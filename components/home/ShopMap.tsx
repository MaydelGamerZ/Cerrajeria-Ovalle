"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { ExternalLink, LocateFixed, Minus, Plus, Store } from "lucide-react";
import type { Map as MapLibreMap, Marker } from "maplibre-gl";
import { useCallback, useEffect, useRef, useState } from "react";

type LatLng = { lat: number; lng: number };

type Props = {
  shop: LatLng;
  name: string;
  mapsUrl: string;
};

// OpenFreeMap: free OpenStreetMap vector tiles, no API key, not Google.
const STYLE_DARK = "https://tiles.openfreemap.org/styles/dark";
const STYLE_FALLBACK = "https://tiles.openfreemap.org/styles/liberty";

function distanceKm(a: LatLng, b: LatLng) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function pinElement(onActivate: () => void) {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "mpin";
  el.setAttribute("aria-label", "Abrir la cerrajería en Google Maps");
  el.innerHTML =
    '<span class="mpin-ring"></span><span class="mpin-ring mpin-ring-2"></span><span class="mpin-head"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg></span><span class="mpin-label">Cerrajería Ovalle</span>';
  el.addEventListener("click", (event) => {
    event.stopPropagation();
    onActivate();
  });
  return el;
}

export default function ShopMap({ shop, name, mapsUrl }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const userMarkerRef = useRef<Marker | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  const openGoogleMaps = useCallback(() => {
    window.open(mapsUrl, "_blank", "noopener,noreferrer");
  }, [mapsUrl]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let disposed = false;
    let observer: IntersectionObserver | undefined;

    (async () => {
      const maplibre = await import("maplibre-gl");
      if (disposed) return;
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const map = new maplibre.Map({
        container,
        style: STYLE_DARK,
        center: [shop.lng, shop.lat],
        zoom: reduce ? 16.4 : 12.2,
        pitch: reduce ? 55 : 0,
        bearing: reduce ? -18 : 0,
        attributionControl: { compact: true },
        cooperativeGestures: true,
        maxPitch: 70,
      });
      mapRef.current = map;

      let triedFallback = false;
      map.on("error", (event) => {
        const msg = String(event?.error?.message ?? "");
        if (!triedFallback && /style|Failed to fetch|404/i.test(msg)) {
          triedFallback = true;
          map.setStyle(STYLE_FALLBACK);
        }
      });

      map.on("style.load", () => {
        const style = map.getStyle();
        const vectorSource = Object.entries(style.sources ?? {}).find(
          ([, source]) => source.type === "vector",
        )?.[0];
        if (vectorSource && !map.getLayer("ovalle-3d")) {
          const labelLayer = style.layers?.find(
            (layer) => layer.type === "symbol",
          )?.id;
          try {
            map.addLayer(
              {
                id: "ovalle-3d",
                source: vectorSource,
                "source-layer": "building",
                type: "fill-extrusion",
                minzoom: 14,
                paint: {
                  "fill-extrusion-color": "#2a4655",
                  "fill-extrusion-height": [
                    "coalesce",
                    ["get", "render_height"],
                    6,
                  ],
                  "fill-extrusion-base": [
                    "coalesce",
                    ["get", "render_min_height"],
                    0,
                  ],
                  "fill-extrusion-opacity": 0.85,
                },
              },
              labelLayer,
            );
          } catch {
            // Style without building data: keep the flat map.
          }
        }
      });

      new maplibre.Marker({
        element: pinElement(openGoogleMaps),
        anchor: "bottom",
      })
        .setLngLat([shop.lng, shop.lat])
        .addTo(map);

      // Tapping anywhere on the map (not dragging) opens Google Maps.
      map.on("click", openGoogleMaps);

      map.once("load", () => {
        if (disposed) return;
        setReady(true);
        if (reduce) return;
        observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              map.flyTo({
                center: [shop.lng, shop.lat],
                zoom: 16.4,
                pitch: 58,
                bearing: -22,
                duration: 3800,
                curve: 1.6,
                essential: false,
              });
              observer?.disconnect();
            }
          },
          { threshold: 0.45 },
        );
        observer.observe(container);
      });

      window.setTimeout(() => {
        if (!disposed && !map.loaded()) setFailed(!map.isStyleLoaded());
      }, 12000);
    })().catch(() => setFailed(true));

    return () => {
      disposed = true;
      observer?.disconnect();
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [shop, openGoogleMaps]);

  const locate = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!("geolocation" in navigator)) {
      setMessage("Tu navegador no comparte ubicación.");
      return;
    }
    setLocating(true);
    setMessage("Buscando tu ubicación…");
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const maplibre = await import("maplibre-gl");
        const me = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        userMarkerRef.current?.remove();
        const dot = document.createElement("span");
        dot.className = "mme";
        userMarkerRef.current = new maplibre.Marker({ element: dot })
          .setLngLat([me.lng, me.lat])
          .addTo(map);
        map.fitBounds(
          new maplibre.LngLatBounds([me.lng, me.lat], [me.lng, me.lat]).extend([
            shop.lng,
            shop.lat,
          ]),
          { padding: 80, pitch: 40, duration: 1800, maxZoom: 16 },
        );
        const km = distanceKm(me, shop);
        setMessage(
          km < 1
            ? `Estás a unos ${Math.round(km * 1000)} m en línea recta.`
            : `Estás a ${km.toFixed(1)} km en línea recta.`,
        );
        setLocating(false);
      },
      () => {
        setLocating(false);
        setMessage("No pudimos ver tu ubicación. Revisa el permiso.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }, [shop]);

  return (
    <div className="smap" data-ready={ready}>
      <div
        ref={containerRef}
        className="smap-canvas"
        data-lenis-prevent
        role="region"
        aria-label={`Mapa con la ubicación de ${name}. Tócalo para abrir Google Maps.`}
      />
      {!ready && (
        <div className="smap-loading" aria-hidden="true">
          <span className="smap-spinner" />
        </div>
      )}
      {failed && (
        <button
          type="button"
          className="smap-fallback"
          onClick={openGoogleMaps}
        >
          Abrir la ubicación en Google Maps
        </button>
      )}
      <div className="smap-controls">
        <button
          type="button"
          onClick={() => mapRef.current?.zoomIn()}
          aria-label="Acercar"
        >
          <Plus size={18} />
        </button>
        <button
          type="button"
          onClick={() => mapRef.current?.zoomOut()}
          aria-label="Alejar"
        >
          <Minus size={18} />
        </button>
        <button
          type="button"
          onClick={() =>
            mapRef.current?.flyTo({
              center: [shop.lng, shop.lat],
              zoom: 16.4,
              pitch: 58,
              bearing: -22,
              duration: 1600,
            })
          }
          aria-label="Centrar en la cerrajería"
        >
          <Store size={18} />
        </button>
        <button
          type="button"
          onClick={locate}
          disabled={locating}
          aria-label="Ver qué tan lejos estoy"
        >
          <LocateFixed size={18} />
        </button>
      </div>
      <button type="button" className="smap-cta" onClick={openGoogleMaps}>
        <ExternalLink size={16} aria-hidden="true" />
        Toca el mapa para abrir Google Maps
      </button>
      {message && (
        <p className="smap-message" aria-live="polite">
          {message}
        </p>
      )}
    </div>
  );
}
