"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { DIRECTIONS_EVENT, googleDirectionsUrl } from "@/lib/contact";
import type {
  GeocodeResult,
  RouteOption,
  RouteResponse,
} from "@/lib/routing/types";
import {
  Box,
  ChevronDown,
  Compass,
  CornerUpLeft,
  CornerUpRight,
  Crosshair,
  ExternalLink,
  Flag,
  ListOrdered,
  LoaderCircle,
  LocateFixed,
  MapPin,
  Minus,
  MoveUp,
  Navigation,
  Plus,
  RotateCcw,
  Search,
  Store,
  X,
} from "lucide-react";
import type {
  GeoJSONSource,
  Map as MapLibreMap,
  Marker,
  StyleSpecification,
} from "maplibre-gl";
import {
  type FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

type LatLng = { lat: number; lng: number };

type Props = {
  shop: LatLng;
  name: string;
  address: string;
};

type Phase =
  | { kind: "idle" }
  | { kind: "choose" }
  | { kind: "locating" }
  | { kind: "routing"; origin: LatLng; label: string }
  | {
      kind: "route";
      origin: LatLng;
      label: string;
      data: RouteResponse;
      selected: number;
    }
  | { kind: "error"; message: string; origin?: LatLng; label?: string };

// OpenFreeMap: OpenStreetMap vector tiles, free and without API key.
const STYLE = "https://tiles.openfreemap.org/styles/dark";
const STYLE_FALLBACK = "https://tiles.openfreemap.org/styles/liberty";
const SHOP_VIEW = { zoom: 16.6, pitch: 58, bearing: -28 };

const COLORS = {
  background: "#0d1a17",
  water: "#0b2340",
  green: "#10201b",
  building: "#1d2b33",
  buildingTop: "#2e4452",
  route: "#ff2a1f",
  routeGlow: "#ff6a5f",
  routeCasing: "#5c0d09",
  alt: "#7DA27A",
};

function tintStyle(map: MapLibreMap) {
  for (const layer of map.getStyle().layers ?? []) {
    const id = layer.id.toLowerCase();
    try {
      if (layer.type === "background") {
        map.setPaintProperty(layer.id, "background-color", COLORS.background);
      } else if (layer.type === "fill" && id.includes("water")) {
        map.setPaintProperty(layer.id, "fill-color", COLORS.water);
      } else if (
        layer.type === "fill" &&
        /park|wood|grass|landcover|green/.test(id)
      ) {
        map.setPaintProperty(layer.id, "fill-color", COLORS.green);
      } else if (layer.type === "fill" && id.includes("building")) {
        map.setLayoutProperty(layer.id, "visibility", "none");
      }
    } catch {
      // Expression-based layers are left untouched.
    }
  }
}

function shopPin() {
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

/** Small car seen from above, pointing north; rotated to the route bearing. */
function carElement() {
  const el = document.createElement("div");
  el.className = "lm-car";
  el.innerHTML = `
    <svg viewBox="0 0 40 64" width="26" height="42" aria-hidden="true">
      <ellipse cx="20" cy="34" rx="17" ry="29" fill="rgba(0,0,0,.35)"/>
      <rect x="5" y="4" width="30" height="56" rx="11" fill="#ff2a1f" stroke="#fff" stroke-width="2.5"/>
      <path d="M10 18 Q20 11 30 18 L28 26 Q20 23 12 26 Z" fill="#1b2430"/>
      <path d="M12 46 Q20 49 28 46 L29 53 Q20 56 11 53 Z" fill="#1b2430"/>
      <rect x="12" y="28" width="16" height="15" rx="3" fill="#ff5a4f"/>
      <circle cx="10" cy="7" r="2.4" fill="#fff6c4"/><circle cx="30" cy="7" r="2.4" fill="#fff6c4"/>
    </svg>`;
  return el;
}

type Track = { coords: [number, number][]; cum: number[]; total: number };

function buildTrack(coords: [number, number][]): Track {
  const cum = [0];
  const k = Math.cos((coords[0][1] * Math.PI) / 180);
  for (let i = 1; i < coords.length; i++) {
    const dx = (coords[i][0] - coords[i - 1][0]) * k;
    const dy = coords[i][1] - coords[i - 1][1];
    cum.push(cum[i - 1] + Math.hypot(dx, dy));
  }
  return { coords, cum, total: cum[cum.length - 1] || 1 };
}

/** Position and bearing (degrees) at fraction t ∈ [0,1] of the route. */
function pointAt(track: Track, t: number) {
  const target = t * track.total;
  let i = 1;
  while (i < track.cum.length - 1 && track.cum[i] < target) i++;
  const a = track.coords[i - 1];
  const b = track.coords[i];
  const seg = track.cum[i] - track.cum[i - 1] || 1;
  const f = Math.min(1, Math.max(0, (target - track.cum[i - 1]) / seg));
  const k = Math.cos((a[1] * Math.PI) / 180);
  const bearing = (Math.atan2((b[0] - a[0]) * k, b[1] - a[1]) * 180) / Math.PI;
  return {
    lngLat: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f] as [
      number,
      number,
    ],
    bearing,
  };
}

function originPin() {
  const el = document.createElement("div");
  el.className = "lm-origin";
  el.innerHTML = `<span class="lm-origin-dot"></span><span class="lm-origin-label">Tu punto de partida</span>`;
  return el;
}

export const fmtDistance = (m: number) =>
  m < 950 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`;

export const fmtDuration = (s: number) => {
  const min = Math.max(1, Math.round(s / 60));
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)} h ${min % 60} min`;
};

function StepIcon({ type, modifier }: { type: string; modifier?: string }) {
  if (type === "arrive" || type === "10") return <Flag size={16} />;
  if (type === "depart" || type === "11") return <Navigation size={16} />;
  if (modifier?.includes("left") || type === "0" || type === "2")
    return <CornerUpLeft size={16} />;
  if (modifier?.includes("right") || type === "1" || type === "3")
    return <CornerUpRight size={16} />;
  return <MoveUp size={16} />;
}

export default function LiveMap({ shop, name, address }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const originRef = useRef<Marker | null>(null);
  const orbitRef = useRef<number | undefined>(undefined);
  const requestRef = useRef<AbortController | null>(null);
  const carRef = useRef<Marker | null>(null);
  const animRef = useRef<number | undefined>(undefined);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [is3d, setIs3d] = useState(true);
  const [wheelHint, setWheelHint] = useState(false);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const [showSteps, setShowSteps] = useState(false);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<GeocodeResult[] | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  const stopOrbit = useCallback(() => {
    if (orbitRef.current) cancelAnimationFrame(orbitRef.current);
    orbitRef.current = undefined;
  }, []);

  const stopRouteAnimation = useCallback(() => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    animRef.current = undefined;
    carRef.current?.remove();
    carRef.current = null;
    const map = mapRef.current;
    if (map?.getLayer("lm-route")) {
      map.setPaintProperty("lm-route", "line-opacity", 1);
      map.setPaintProperty("lm-route-glow", "line-opacity", 0.5);
    }
  }, []);

  /**
   * Red route blinks while a small car drives from the origin to the shop,
   * pauses at the door and starts again. Without motion (reduced-motion
   * preference) the car simply waits at the origin and the line stays solid.
   */
  const startRouteAnimation = useCallback(
    async (coords: [number, number][]) => {
      const map = mapRef.current;
      if (!map || coords.length < 2) return;
      stopRouteAnimation();
      const maplibre = await import("maplibre-gl");
      const track = buildTrack(coords);
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const start = pointAt(track, 0);
      carRef.current = new maplibre.Marker({
        element: carElement(),
        rotationAlignment: "map",
        pitchAlignment: "map",
      })
        .setLngLat(start.lngLat)
        .setRotation(start.bearing)
        .addTo(map);
      if (reduce) return;

      // ~1.2 s per km, between 6 and 16 s, plus a short stop at the shop.
      const km = track.total * 111;
      const drive = Math.min(16000, Math.max(6000, km * 1200));
      const pause = 1400;
      const t0 = performance.now() + 1600; // wait for the camera to settle
      let lastBlink = 0;
      const step = (now: number) => {
        const elapsed = now - t0;
        const cycle = drive + pause;
        const t = elapsed < 0 ? 0 : Math.min(1, (elapsed % cycle) / drive);
        const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        const p = pointAt(track, eased);
        carRef.current?.setLngLat(p.lngLat).setRotation(p.bearing);
        if (now - lastBlink > 40 && map.getLayer("lm-route")) {
          const pulse = 0.5 + 0.5 * Math.sin(now / 210);
          map.setPaintProperty("lm-route", "line-opacity", 0.35 + 0.65 * pulse);
          map.setPaintProperty(
            "lm-route-glow",
            "line-opacity",
            0.15 + 0.6 * pulse,
          );
          lastBlink = now;
        }
        animRef.current = requestAnimationFrame(step);
      };
      animRef.current = requestAnimationFrame(step);
    },
    [stopRouteAnimation],
  );

  /* ───────────── map setup ───────────── */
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
        // Phones: one finger scrolls the page, two fingers move the map.
        cooperativeGestures: coarse,
      });
      mapRef.current = map;

      // Desktop: the wheel only zooms after clicking the map.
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
                    COLORS.building,
                    40,
                    COLORS.buildingTop,
                  ],
                  "fill-extrusion-height": heightExpr(rise),
                  "fill-extrusion-base": [
                    "coalesce",
                    ["get", "render_min_height"],
                    0,
                  ],
                  "fill-extrusion-opacity": 0.9,
                },
              },
              labelLayer,
            );
          } catch {
            // Style without building data.
          }
        }
        const empty = { type: "FeatureCollection" as const, features: [] };
        if (!map.getSource("lm-alt")) {
          map.addSource("lm-alt", { type: "geojson", data: empty });
          map.addLayer(
            {
              id: "lm-alt",
              type: "line",
              source: "lm-alt",
              layout: { "line-cap": "round", "line-join": "round" },
              paint: {
                "line-color": COLORS.alt,
                "line-width": 5,
                "line-opacity": 0.55,
              },
            },
            labelLayer,
          );
        }
        if (!map.getSource("lm-route")) {
          map.addSource("lm-route", {
            type: "geojson",
            data: empty,
            lineMetrics: true,
          });
          map.addLayer(
            {
              id: "lm-route-glow",
              type: "line",
              source: "lm-route",
              layout: { "line-cap": "round", "line-join": "round" },
              paint: {
                "line-color": COLORS.routeGlow,
                "line-width": 22,
                "line-blur": 10,
                "line-opacity": 0.5,
              },
            },
            labelLayer,
          );
          map.addLayer(
            {
              id: "lm-route-casing",
              type: "line",
              source: "lm-route",
              layout: { "line-cap": "round", "line-join": "round" },
              paint: {
                "line-color": COLORS.routeCasing,
                "line-width": 11,
                "line-opacity": 0.85,
              },
            },
            labelLayer,
          );
          map.addLayer(
            {
              id: "lm-route",
              type: "line",
              source: "lm-route",
              layout: { "line-cap": "round", "line-join": "round" },
              paint: {
                "line-width": 6,
                "line-color": COLORS.route,
              },
            },
            labelLayer,
          );
        }
      });

      const popup = new maplibre.Popup({
        offset: 34,
        closeButton: false,
        className: "lm-popup",
        maxWidth: "260px",
      }).setHTML(`<strong>${name}</strong><span>${address}</span>`);

      new maplibre.Marker({ element: shopPin(), anchor: "bottom" })
        .setLngLat([shop.lng, shop.lat])
        .setPopup(popup)
        .addTo(map);

      for (const type of ["mousedown", "touchstart", "wheel", "dragstart"]) {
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
              if (!disposed && !originRef.current) orbit();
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
      requestRef.current?.abort();
      if (animRef.current) cancelAnimationFrame(animRef.current);
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [shop, name, address, stopOrbit]);

  /* ───────────── drawing ───────────── */
  const drawRoute = useCallback(
    async (data: RouteResponse, selected: number, origin: LatLng) => {
      const map = mapRef.current;
      if (!map) return;
      const maplibre = await import("maplibre-gl");
      const route = data.routes[selected];
      (map.getSource("lm-route") as GeoJSONSource | undefined)?.setData({
        type: "Feature",
        properties: {},
        geometry: route.geometry,
      });
      (map.getSource("lm-alt") as GeoJSONSource | undefined)?.setData({
        type: "FeatureCollection",
        features: data.routes
          .filter((_, i) => i !== selected)
          .map((alt) => ({
            type: "Feature" as const,
            properties: {},
            geometry: alt.geometry,
          })),
      });
      originRef.current?.remove();
      originRef.current = new maplibre.Marker({
        element: originPin(),
        anchor: "center",
      })
        .setLngLat([origin.lng, origin.lat])
        .addTo(map);

      const bounds = new maplibre.LngLatBounds(
        route.geometry.coordinates[0],
        route.geometry.coordinates[0],
      );
      for (const c of route.geometry.coordinates) bounds.extend(c);
      bounds.extend([shop.lng, shop.lat]);
      const wide = window.matchMedia("(min-width: 900px)").matches;
      map.fitBounds(bounds, {
        padding: wide
          ? { top: 70, bottom: 70, left: 430, right: 90 }
          : {
              top: 50,
              bottom: Math.round(
                (containerRef.current?.clientHeight ?? 600) * 0.55,
              ),
              left: 40,
              right: 64,
            },
        pitch: is3d ? 40 : 0,
        bearing: 0,
        duration: 1800,
        maxZoom: 16.5,
      });
      startRouteAnimation(route.geometry.coordinates);
    },
    [shop, is3d, startRouteAnimation],
  );

  const clearRoute = useCallback(() => {
    const map = mapRef.current;
    const empty = { type: "FeatureCollection" as const, features: [] };
    (map?.getSource("lm-route") as GeoJSONSource | undefined)?.setData(empty);
    (map?.getSource("lm-alt") as GeoJSONSource | undefined)?.setData(empty);
    originRef.current?.remove();
    originRef.current = null;
    stopRouteAnimation();
  }, [stopRouteAnimation]);

  const requestRoute = useCallback(
    async (origin: LatLng, label: string) => {
      stopOrbit();
      requestRef.current?.abort();
      const controller = new AbortController();
      requestRef.current = controller;
      setPhase({ kind: "routing", origin, label });
      setShowSteps(false);
      try {
        const res = await fetch(
          `/api/route?from=${origin.lat.toFixed(5)},${origin.lng.toFixed(5)}`,
          { signal: controller.signal },
        );
        const data = await res.json();
        if (!res.ok || !data?.routes?.length) {
          throw new Error(
            data?.error ?? "No fue posible calcular la ruta en este momento.",
          );
        }
        setPhase({ kind: "route", origin, label, data, selected: 0 });
        await drawRoute(data, 0, origin);
      } catch (error) {
        if ((error as Error).name === "AbortError") return;
        clearRoute();
        setPhase({
          kind: "error",
          origin,
          label,
          message:
            (error as Error).message ||
            "No fue posible calcular la ruta en este momento.",
        });
      }
    },
    [drawRoute, clearRoute, stopOrbit],
  );

  const useMyLocation = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setPhase({
        kind: "error",
        message:
          "Tu navegador no permite compartir la ubicación. Escribe tu punto de partida.",
      });
      return;
    }
    setPhase({ kind: "locating" });
    navigator.geolocation.getCurrentPosition(
      (position) =>
        requestRoute(
          { lat: position.coords.latitude, lng: position.coords.longitude },
          "Tu ubicación actual",
        ),
      (err) =>
        setPhase({
          kind: "error",
          message:
            err.code === err.PERMISSION_DENIED
              ? "No autorizaste el acceso a tu ubicación. Puedes escribir una dirección o un lugar de Mazatlán."
              : "No pudimos obtener tu ubicación. Escribe una dirección o un lugar de Mazatlán.",
        }),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  }, [requestRoute]);

  const search = async (event: FormEvent) => {
    event.preventDefault();
    const q = query.trim();
    if (q.length < 3) {
      setSearchError("Escribe al menos 3 letras.");
      return;
    }
    setSearching(true);
    setSearchError(null);
    setResults(null);
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error);
      setResults(data.results ?? []);
      if (!data.results?.length) {
        setSearchError(
          "No encontramos ese lugar en Mazatlán. Prueba con calle y colonia.",
        );
      }
    } catch {
      setSearchError("La búsqueda no está disponible. Intenta de nuevo.");
    } finally {
      setSearching(false);
    }
  };

  const openPanel = useCallback(() => {
    stopOrbit();
    setPhase((p) => (p.kind === "idle" ? { kind: "choose" } : p));
  }, [stopOrbit]);

  useEffect(() => {
    const handler = () => openPanel();
    window.addEventListener(DIRECTIONS_EVENT, handler);
    return () => window.removeEventListener(DIRECTIONS_EVENT, handler);
  }, [openPanel]);

  const closePanel = () => {
    requestRef.current?.abort();
    clearRoute();
    setPhase({ kind: "idle" });
    setResults(null);
    setQuery("");
    setSearchError(null);
  };

  const selectRoute = async (index: number) => {
    if (phase.kind !== "route") return;
    setPhase({ ...phase, selected: index });
    await drawRoute(phase.data, index, phase.origin);
  };

  const focusStep = (coords: [number, number]) => {
    mapRef.current?.flyTo({
      center: coords,
      zoom: 17.2,
      pitch: is3d ? 50 : 0,
      duration: 1100,
    });
  };

  /* ───────────── controls ───────────── */
  const recenter = () => {
    stopOrbit();
    mapRef.current?.flyTo({
      center: [shop.lng, shop.lat],
      ...SHOP_VIEW,
      pitch: is3d ? SHOP_VIEW.pitch : 0,
      duration: 1600,
    });
  };

  const fitRoute = () => {
    if (phase.kind === "route")
      drawRoute(phase.data, phase.selected, phase.origin);
  };

  const toggle3d = () => {
    stopOrbit();
    const next = !is3d;
    setIs3d(next);
    mapRef.current?.easeTo({
      pitch: next ? SHOP_VIEW.pitch : 0,
      bearing: next ? mapRef.current.getBearing() : 0,
      duration: 1100,
    });
  };

  const route: RouteOption | null =
    phase.kind === "route" ? phase.data.routes[phase.selected] : null;
  const externalOrigin =
    phase.kind === "route" || phase.kind === "routing"
      ? phase.origin
      : phase.kind === "error"
        ? phase.origin
        : undefined;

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
          href={googleDirectionsUrl()}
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
          aria-label="Vista inclinada 3D"
          title="Vista 3D / 2D"
        >
          <Box size={18} />
          <span className="lm-tag">{is3d ? "3D" : "2D"}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            stopOrbit();
            mapRef.current?.easeTo({ bearing: 0, duration: 900 });
          }}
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
        {route && (
          <button
            type="button"
            onClick={fitRoute}
            aria-label="Ver la ruta completa"
            title="Ver la ruta completa"
          >
            <Crosshair size={18} />
          </button>
        )}
      </div>

      {phase.kind === "idle" ? (
        <div className="lm-go-row">
          <button
            type="button"
            className="lm-go lm-go-me"
            onClick={() => {
              stopOrbit();
              useMyLocation();
            }}
          >
            <LocateFixed size={17} aria-hidden="true" />
            Ruta desde mi ubicación
          </button>
          <button type="button" className="lm-go lm-go-alt" onClick={openPanel}>
            <Navigation size={16} aria-hidden="true" />
            Otra dirección
          </button>
        </div>
      ) : (
        <section className="lm-panel" aria-label="Cómo llegar a la cerrajería">
          <header className="lm-panel-head">
            <span className="lm-panel-k">
              <Navigation size={14} aria-hidden="true" /> Cómo llegar
            </span>
            <button
              type="button"
              className="lm-panel-x"
              onClick={closePanel}
              aria-label="Cerrar indicaciones"
            >
              <X size={18} />
            </button>
          </header>

          {(phase.kind === "choose" ||
            phase.kind === "locating" ||
            (phase.kind === "error" && !phase.origin)) && (
            <div className="lm-choose">
              <p className="lm-panel-t">¿Desde dónde sales?</p>
              <button
                type="button"
                className="lm-opt"
                onClick={useMyLocation}
                disabled={phase.kind === "locating"}
              >
                {phase.kind === "locating" ? (
                  <LoaderCircle size={18} className="spin" aria-hidden="true" />
                ) : (
                  <LocateFixed size={18} aria-hidden="true" />
                )}
                <span>
                  <strong>Usar mi ubicación actual</strong>
                  <small>Tu navegador te pedirá permiso.</small>
                </span>
              </button>
              <form className="lm-search" onSubmit={search}>
                <label htmlFor="lm-q" className="sr-only">
                  Dirección o lugar de partida en Mazatlán
                </label>
                <Search size={16} aria-hidden="true" />
                <input
                  id="lm-q"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Escribe una dirección o lugar"
                  autoComplete="street-address"
                  enterKeyHint="search"
                />
                <button type="submit" disabled={searching}>
                  {searching ? (
                    <LoaderCircle size={16} className="spin" />
                  ) : (
                    "Buscar"
                  )}
                </button>
              </form>
              {searchError && <p className="lm-note">{searchError}</p>}
              {results && results.length > 0 && (
                <ul className="lm-results">
                  {results.map((r) => (
                    <li key={`${r.lat},${r.lng}`}>
                      <button
                        type="button"
                        onClick={() =>
                          requestRoute({ lat: r.lat, lng: r.lng }, r.label)
                        }
                      >
                        <MapPin size={15} aria-hidden="true" />
                        {r.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {phase.kind === "error" && (
                <p className="lm-error" role="alert">
                  {phase.message}
                </p>
              )}
            </div>
          )}

          {phase.kind === "routing" && (
            <div className="lm-state" aria-live="polite">
              <LoaderCircle size={20} className="spin" aria-hidden="true" />
              Calculando la ruta por calles…
            </div>
          )}

          {phase.kind === "error" && phase.origin && (
            <div className="lm-state is-error" role="alert">
              <p>{phase.message}</p>
              <div className="lm-row">
                <button
                  type="button"
                  className="lm-btn"
                  onClick={() =>
                    phase.origin &&
                    requestRoute(phase.origin, phase.label ?? "Origen")
                  }
                >
                  <RotateCcw size={15} aria-hidden="true" /> Reintentar
                </button>
                <button
                  type="button"
                  className="lm-btn is-ghost"
                  onClick={() => setPhase({ kind: "choose" })}
                >
                  Cambiar origen
                </button>
              </div>
            </div>
          )}

          {route && phase.kind === "route" && (
            <div className="lm-result" aria-live="polite">
              <p className="lm-from">
                <span className="lm-from-dot" aria-hidden="true" />
                Desde: {phase.label}
              </p>
              <div className="lm-stats">
                <div>
                  <span className="lm-stat-v">
                    {fmtDuration(route.duration)}
                  </span>
                  <span className="lm-stat-l">tiempo estimado</span>
                </div>
                <div>
                  <span className="lm-stat-v">
                    {fmtDistance(route.distance)}
                  </span>
                  <span className="lm-stat-l">por calles</span>
                </div>
              </div>
              <p className="lm-summary">{route.summary}</p>
              {phase.data.routes.length > 1 && (
                <fieldset className="lm-alts">
                  <legend>Rutas disponibles</legend>
                  {phase.data.routes.map((alt, i) => (
                    <button
                      key={`${alt.distance}-${alt.duration}`}
                      type="button"
                      aria-pressed={i === phase.selected}
                      onClick={() => selectRoute(i)}
                    >
                      <strong>{fmtDuration(alt.duration)}</strong>
                      <span>{fmtDistance(alt.distance)}</span>
                    </button>
                  ))}
                </fieldset>
              )}
              <button
                type="button"
                className="lm-steps-toggle"
                aria-expanded={showSteps}
                aria-controls="lm-steps"
                onClick={() => setShowSteps((v) => !v)}
              >
                <ListOrdered size={16} aria-hidden="true" />
                {showSteps ? "Ocultar indicaciones" : "Ver indicaciones"}
                <ChevronDown
                  size={16}
                  className={showSteps ? "is-open" : undefined}
                  aria-hidden="true"
                />
              </button>
              {showSteps && (
                <ol id="lm-steps" className="lm-steps">
                  {route.steps
                    .filter((s) => s.distance > 0 || s.type === "arrive")
                    .map((step, i) => (
                      <li key={`${i}-${step.location.join(",")}`}>
                        <button
                          type="button"
                          onClick={() => focusStep(step.location)}
                        >
                          <span className="lm-step-ic">
                            <StepIcon
                              type={step.type}
                              modifier={step.modifier}
                            />
                          </span>
                          <span className="lm-step-t">{step.instruction}</span>
                          {step.distance > 0 && (
                            <span className="lm-step-d">
                              {fmtDistance(step.distance)}
                            </span>
                          )}
                        </button>
                      </li>
                    ))}
                </ol>
              )}
              <p className="lm-disclaimer">
                Tiempo estimado sin tráfico en tiempo real.{" "}
                {phase.data.attribution}
              </p>
              <div className="lm-row">
                <button
                  type="button"
                  className="lm-btn is-ghost"
                  onClick={() => {
                    clearRoute();
                    setPhase({ kind: "choose" });
                  }}
                >
                  Cambiar origen
                </button>
              </div>
            </div>
          )}

          <a
            className="lm-ext"
            href={googleDirectionsUrl(externalOrigin)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <ExternalLink size={15} aria-hidden="true" />
            Abrir navegación en Google Maps
          </a>
        </section>
      )}
    </div>
  );
}
