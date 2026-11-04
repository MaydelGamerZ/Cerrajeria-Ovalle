"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import {
  Box,
  Compass,
  LocateFixed,
  Minus,
  Navigation,
  Plus,
  Store,
} from "lucide-react";
import type {
  GeoJSONSource,
  Map as MapLibreMap,
  Marker,
  StyleSpecification,
} from "maplibre-gl";
import { useCallback, useEffect, useRef, useState } from "react";

type LatLng = { lat: number; lng: number };

type Props = {
  shop: LatLng;
  name: string;
  address: string;
  directionsUrl: string;
};

// OpenFreeMap: free OpenStreetMap vector tiles, no API key required.
const STYLE = "https://tiles.openfreemap.org/styles/positron";
const STYLE_FALLBACK = "https://tiles.openfreemap.org/styles/liberty";

const SHOP_VIEW = { zoom: 16.8, pitch: 60, bearing: -28 };

const PALETTE = {
  background: "#eef1ea",
  water: "#bfe6d4",
  green: "#d6eedd",
  building: "#d9dce9",
  buildingTop: "#c4c8dd",
};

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

/** Recolors the neutral Positron style to the site palette. */
function tintStyle(map: MapLibreMap) {
  const layers = map.getStyle().layers ?? [];
  for (const layer of layers) {
    const id = layer.id.toLowerCase();
    try {
      if (layer.type === "background") {
        map.setPaintProperty(layer.id, "background-color", PALETTE.background);
      } else if (layer.type === "fill" && id.includes("water")) {
        map.setPaintProperty(layer.id, "fill-color", PALETTE.water);
      } else if (
        layer.type === "fill" &&
        /park|wood|grass|landcover|green/.test(id)
      ) {
        map.setPaintProperty(layer.id, "fill-color", PALETTE.green);
      } else if (layer.type === "fill" && id.includes("building")) {
        map.setLayoutProperty(layer.id, "visibility", "none");
      }
    } catch {
      // Some layers use expressions we leave untouched.
    }
  }
}

function pinElement() {
  const el = document.createElement("div");
  el.className = "lm-pin";
  el.innerHTML = `
    <span class="lm-pin-ring"></span>
    <span class="lm-pin-ring lm-pin-ring-2"></span>
    <span class="lm-pin-head">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>
    </span>
    <span class="lm-pin-label">Cerrajería Ovalle</span>`;
  return el;
}

export default function LiveMap({ shop, name, address, directionsUrl }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const userMarkerRef = useRef<Marker | null>(null);
  const orbitRef = useRef<number | undefined>(undefined);
  const dashRef = useRef<number | undefined>(undefined);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [is3d, setIs3d] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [wheelHint, setWheelHint] = useState(false);

  const stopOrbit = useCallback(() => {
    if (orbitRef.current) cancelAnimationFrame(orbitRef.current);
    orbitRef.current = undefined;
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let disposed = false;
    let observer: IntersectionObserver | undefined;
    let hintTimer: number | undefined;

    (async () => {
      const maplibre = await import("maplibre-gl");
      if (disposed) return;
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const coarse = window.matchMedia("(pointer: coarse)").matches;

      const map = new maplibre.Map({
        container,
        style: STYLE,
        center: reduce ? [shop.lng, shop.lat] : [-106.41, 23.235],
        zoom: reduce ? SHOP_VIEW.zoom : 11.6,
        pitch: reduce ? SHOP_VIEW.pitch : 0,
        bearing: reduce ? SHOP_VIEW.bearing : 0,
        maxPitch: 75,
        attributionControl: { compact: true },
        // On phones one finger scrolls the page; two fingers move the map.
        cooperativeGestures: coarse,
      });
      mapRef.current = map;

      // Desktop: the wheel zooms only after the visitor clicks the map,
      // so scrolling the page never gets trapped.
      if (!coarse) {
        map.scrollZoom.disable();
        map.on("click", () => map.scrollZoom.enable());
        container.addEventListener("mouseleave", () =>
          map.scrollZoom.disable(),
        );
        container.addEventListener(
          "wheel",
          () => {
            if (map.scrollZoom.isEnabled()) return;
            setWheelHint(true);
            window.clearTimeout(hintTimer);
            hintTimer = window.setTimeout(() => setWheelHint(false), 1600);
          },
          { passive: true },
        );
      }

      let triedFallback = false;
      map.on("error", (event) => {
        const msg = String(event?.error?.message ?? "");
        if (!triedFallback && /style|Failed to fetch|404/i.test(msg)) {
          triedFallback = true;
          map.setStyle(STYLE_FALLBACK);
        }
      });

      let rise = reduce ? 1 : 0;
      const heightExpr = (factor: number) =>
        [
          "*",
          ["coalesce", ["get", "render_height"], 6],
          factor,
        ] as unknown as number;

      map.on("style.load", () => {
        tintStyle(map);
        const style = map.getStyle() as StyleSpecification;
        const vectorSource = Object.entries(style.sources ?? {}).find(
          ([, source]) => source.type === "vector",
        )?.[0];
        const labelLayer = style.layers?.find(
          (layer) => layer.type === "symbol",
        )?.id;
        if (vectorSource && !map.getLayer("lm-3d")) {
          try {
            map.addLayer(
              {
                id: "lm-3d",
                source: vectorSource,
                "source-layer": "building",
                type: "fill-extrusion",
                minzoom: 13.5,
                paint: {
                  "fill-extrusion-color": [
                    "interpolate",
                    ["linear"],
                    ["coalesce", ["get", "render_height"], 6],
                    0,
                    PALETTE.building,
                    40,
                    PALETTE.buildingTop,
                  ],
                  "fill-extrusion-height": heightExpr(rise),
                  "fill-extrusion-base": [
                    "coalesce",
                    ["get", "render_min_height"],
                    0,
                  ],
                  "fill-extrusion-opacity": 0.92,
                },
              },
              labelLayer,
            );
          } catch {
            // Style without building data: keep the flat map.
          }
        }
        if (!map.getSource("lm-route")) {
          map.addSource("lm-route", {
            type: "geojson",
            data: { type: "FeatureCollection", features: [] },
          });
          map.addLayer({
            id: "lm-route",
            type: "line",
            source: "lm-route",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": "#141a4f",
              "line-width": 3.5,
              "line-dasharray": [0, 2, 2],
            },
          });
        }
      });

      const popup = new maplibre.Popup({
        offset: 34,
        closeButton: false,
        className: "lm-popup",
        maxWidth: "260px",
      }).setHTML(
        `<strong>${name}</strong><span>${address}</span><a href="${directionsUrl}" target="_blank" rel="noopener noreferrer">Cómo llegar →</a>`,
      );

      new maplibre.Marker({ element: pinElement(), anchor: "bottom" })
        .setLngLat([shop.lng, shop.lat])
        .setPopup(popup)
        .addTo(map);

      const userStops = ["mousedown", "touchstart", "wheel", "dragstart"];
      for (const type of userStops) {
        container.addEventListener(type, stopOrbit, { passive: true });
      }

      const animateRise = () => {
        const start = performance.now();
        const step = (now: number) => {
          if (disposed) return;
          rise = Math.min(1, (now - start) / 2600);
          const eased = 1 - (1 - rise) ** 3;
          if (map.getLayer("lm-3d")) {
            map.setPaintProperty(
              "lm-3d",
              "fill-extrusion-height",
              heightExpr(eased),
            );
          }
          if (rise < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      };

      const orbit = () => {
        let last = performance.now();
        const step = (now: number) => {
          if (disposed) return;
          const dt = now - last;
          last = now;
          map.setBearing(map.getBearing() + dt * 0.004);
          orbitRef.current = requestAnimationFrame(step);
        };
        orbitRef.current = requestAnimationFrame(step);
      };

      map.once("load", () => {
        if (disposed) return;
        setReady(true);
        if (reduce) return;
        observer = new IntersectionObserver(
          (entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            observer?.disconnect();
            map.flyTo({
              center: [shop.lng, shop.lat],
              ...SHOP_VIEW,
              duration: 4200,
              curve: 1.5,
              essential: false,
            });
            window.setTimeout(animateRise, 1800);
            map.once("moveend", () => {
              if (!disposed) orbit();
            });
          },
          { threshold: 0.4 },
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
      window.clearTimeout(hintTimer);
      stopOrbit();
      if (dashRef.current) cancelAnimationFrame(dashRef.current);
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [shop, name, address, directionsUrl, stopOrbit]);

  const recenter = () => {
    stopOrbit();
    mapRef.current?.flyTo({
      center: [shop.lng, shop.lat],
      ...SHOP_VIEW,
      pitch: is3d ? SHOP_VIEW.pitch : 0,
      duration: 1600,
    });
  };

  const toggle3d = () => {
    stopOrbit();
    const next = !is3d;
    setIs3d(next);
    mapRef.current?.easeTo({
      pitch: next ? SHOP_VIEW.pitch : 0,
      bearing: next ? SHOP_VIEW.bearing : 0,
      duration: 1100,
    });
  };

  const north = () => {
    stopOrbit();
    mapRef.current?.easeTo({ bearing: 0, duration: 900 });
  };

  const animateDash = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const sequence = [
      [0, 4, 3],
      [0.5, 4, 2.5],
      [1, 4, 2],
      [1.5, 4, 1.5],
      [2, 4, 1],
      [2.5, 4, 0.5],
      [3, 4, 0],
      [0, 0.5, 3, 3.5],
      [0, 1, 3, 3],
      [0, 1.5, 3, 2.5],
      [0, 2, 3, 2],
      [0, 2.5, 3, 1.5],
      [0, 3, 3, 1],
      [0, 3.5, 3, 0.5],
    ];
    let index = 0;
    let last = 0;
    const step = (now: number) => {
      if (now - last > 70 && map.getLayer("lm-route")) {
        map.setPaintProperty(
          "lm-route",
          "line-dasharray",
          sequence[index % sequence.length],
        );
        index++;
        last = now;
      }
      dashRef.current = requestAnimationFrame(step);
    };
    if (dashRef.current) cancelAnimationFrame(dashRef.current);
    dashRef.current = requestAnimationFrame(step);
  }, []);

  const locate = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    stopOrbit();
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
        dot.className = "lm-me";
        userMarkerRef.current = new maplibre.Marker({ element: dot })
          .setLngLat([me.lng, me.lat])
          .addTo(map);
        (map.getSource("lm-route") as GeoJSONSource | undefined)?.setData({
          type: "Feature",
          properties: {},
          geometry: {
            type: "LineString",
            coordinates: [
              [me.lng, me.lat],
              [shop.lng, shop.lat],
            ],
          },
        });
        animateDash();
        map.fitBounds(
          new maplibre.LngLatBounds([me.lng, me.lat], [me.lng, me.lat]).extend([
            shop.lng,
            shop.lat,
          ]),
          { padding: 90, pitch: 35, bearing: 0, duration: 1800, maxZoom: 16 },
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
  }, [shop, stopOrbit, animateDash]);

  return (
    <div className="lm" data-ready={ready}>
      <div
        ref={containerRef}
        className="lm-canvas"
        role="region"
        aria-label={`Mapa interactivo con la ubicación de ${name}`}
      />
      {!ready && !failed && (
        <div className="lm-loading" aria-hidden="true">
          <span className="lm-spinner" />
          <span>Cargando mapa…</span>
        </div>
      )}
      {failed && (
        <a
          className="lm-fallback"
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          No se pudo cargar el mapa. Abrir la ubicación en Google Maps
        </a>
      )}
      <div className={`lm-hint ${wheelHint ? "is-on" : ""}`} aria-hidden="true">
        Haz clic en el mapa para usar el zoom con la rueda
      </div>
      <div className="lm-controls" aria-label="Controles del mapa">
        <button
          type="button"
          onClick={() => mapRef.current?.zoomIn()}
          aria-label="Acercar"
          title="Acercar"
        >
          <Plus size={18} />
        </button>
        <button
          type="button"
          onClick={() => mapRef.current?.zoomOut()}
          aria-label="Alejar"
          title="Alejar"
        >
          <Minus size={18} />
        </button>
        <button
          type="button"
          onClick={toggle3d}
          aria-pressed={is3d}
          aria-label="Vista 3D"
          title="Vista 3D / 2D"
        >
          <Box size={18} />
          <span className="lm-tag">{is3d ? "3D" : "2D"}</span>
        </button>
        <button
          type="button"
          onClick={north}
          aria-label="Orientar al norte"
          title="Orientar al norte"
        >
          <Compass size={18} />
        </button>
        <button
          type="button"
          onClick={recenter}
          aria-label="Centrar en la cerrajería"
          title="Centrar en la cerrajería"
        >
          <Store size={18} />
        </button>
        <button
          type="button"
          onClick={locate}
          disabled={locating}
          aria-label="¿Qué tan lejos estoy?"
          title="¿Qué tan lejos estoy?"
        >
          <LocateFixed size={18} />
        </button>
      </div>
      <a
        className="lm-go"
        href={directionsUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Navigation size={16} aria-hidden="true" />
        Cómo llegar
      </a>
      {message && (
        <p className="lm-message" aria-live="polite">
          {message}
        </p>
      )}
    </div>
  );
}
