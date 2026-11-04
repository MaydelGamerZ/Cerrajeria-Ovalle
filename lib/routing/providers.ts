import { osrmInstruction } from "./instructions";
import type {
  GeocodeResult,
  LngLat,
  RouteOption,
  RouteResponse,
  RouteStep,
} from "./types";

/**
 * Server-side routing providers. The browser never talks to them directly:
 * /api/route and /api/geocode proxy these calls so API keys stay on the
 * server and the provider can be swapped through environment variables.
 *
 * Order:
 *  1. openrouteservice, when ORS_API_KEY is configured (recommended for
 *     production; free tier with explicit usage limits).
 *  2. OSRM-compatible engine at OSRM_BASE_URL (default: FOSSGIS server
 *     routing.openstreetmap.de, the engine used on openstreetmap.org).
 *
 * If every provider fails the API answers with an error. It never
 * fabricates a straight line between the two points.
 */

const TIMEOUT_MS = 9000;
const USER_AGENT =
  "CerrajeriaOvalleWeb/1.0 (+https://www.cerrajeria-ovalle.online)";

const ORS_KEY = process.env.ORS_API_KEY?.trim();
const OSRM_BASE =
  process.env.OSRM_BASE_URL?.trim().replace(/\/$/, "") ||
  "https://routing.openstreetmap.de/routed-car";

/** Mazatlán metropolitan area, used to bias and validate geocoding. */
export const MAZATLAN_BBOX = {
  minLng: -106.62,
  minLat: 23.05,
  maxLng: -106.22,
  maxLat: 23.45,
};

/** Wider service area accepted as a route origin (southern Sinaloa). */
export const ORIGIN_AREA = {
  minLng: -107.6,
  minLat: 22.4,
  maxLng: -105.2,
  maxLat: 24.6,
};

export function inArea(
  point: { lat: number; lng: number },
  area: typeof ORIGIN_AREA,
) {
  return (
    point.lng >= area.minLng &&
    point.lng <= area.maxLng &&
    point.lat >= area.minLat &&
    point.lat <= area.maxLat
  );
}

async function getJson(url: string, init?: RequestInit) {
  const response = await fetch(url, {
    ...init,
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "application/json",
      ...(init?.headers ?? {}),
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} from ${new URL(url).host}`);
  }
  return response.json();
}

function isLineString(coords: unknown): coords is LngLat[] {
  return (
    Array.isArray(coords) &&
    coords.length >= 2 &&
    coords.every(
      (c) =>
        Array.isArray(c) &&
        typeof c[0] === "number" &&
        typeof c[1] === "number",
    )
  );
}

/* ───────────── openrouteservice ───────────── */

type OrsStep = {
  distance: number;
  duration: number;
  type: number;
  instruction: string;
  name: string;
  way_points: [number, number];
};

async function orsRoute(from: LngLat, to: LngLat): Promise<RouteResponse> {
  const data = await getJson(
    "https://api.openrouteservice.org/v2/directions/driving-car/geojson",
    {
      method: "POST",
      headers: {
        Authorization: ORS_KEY ?? "",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        coordinates: [from, to],
        language: "es",
        instructions: true,
        units: "m",
        alternative_routes: {
          target_count: 3,
          weight_factor: 1.6,
          share_factor: 0.6,
        },
      }),
    },
  );

  const routes: RouteOption[] = (data.features ?? [])
    .map(
      (feature: {
        geometry: { coordinates: LngLat[] };
        properties: {
          summary: { distance: number; duration: number };
          segments: { steps: OrsStep[] }[];
        };
      }) => {
        const coords = feature.geometry?.coordinates;
        if (!isLineString(coords)) return null;
        const steps: RouteStep[] = feature.properties.segments.flatMap(
          (segment) =>
            segment.steps.map((step) => ({
              instruction: step.instruction,
              distance: step.distance,
              duration: step.duration,
              name: step.name === "-" ? "" : step.name,
              type: String(step.type),
              location: coords[step.way_points[0]] ?? coords[0],
            })),
        );
        return {
          distance: feature.properties.summary.distance,
          duration: feature.properties.summary.duration,
          geometry: { type: "LineString" as const, coordinates: coords },
          steps,
          summary: mainStreets(steps),
        };
      },
    )
    .filter(Boolean);

  if (!routes.length) throw new Error("openrouteservice returned no route");
  return {
    provider: "openrouteservice",
    attribution: "Rutas © openrouteservice.org · Datos © OpenStreetMap",
    trafficAware: false,
    routes,
  };
}

/* ───────────── OSRM ───────────── */

type OsrmStep = {
  distance: number;
  duration: number;
  name: string;
  ref?: string;
  maneuver: {
    type: string;
    modifier?: string;
    exit?: number;
    location: LngLat;
  };
};

async function osrmRoute(from: LngLat, to: LngLat): Promise<RouteResponse> {
  const url = `${OSRM_BASE}/route/v1/driving/${from.join(",")};${to.join(",")}?overview=full&geometries=geojson&steps=true&alternatives=true`;
  const data = await getJson(url);
  if (data.code !== "Ok") throw new Error(`OSRM: ${data.code}`);

  const routes: RouteOption[] = (data.routes ?? [])
    .map(
      (route: {
        distance: number;
        duration: number;
        geometry: { coordinates: LngLat[] };
        legs: { steps: OsrmStep[] }[];
      }) => {
        if (!isLineString(route.geometry?.coordinates)) return null;
        const raw = route.legs.flatMap((leg) => leg.steps);
        const steps: RouteStep[] = raw.map((step, index) => ({
          instruction: osrmInstruction(step, index === raw.length - 1),
          distance: step.distance,
          duration: step.duration,
          name: step.name || step.ref || "",
          type: step.maneuver.type,
          modifier: step.maneuver.modifier,
          location: step.maneuver.location,
        }));
        return {
          distance: route.distance,
          duration: route.duration,
          geometry: {
            type: "LineString" as const,
            coordinates: route.geometry.coordinates,
          },
          steps,
          summary: mainStreets(steps),
        };
      },
    )
    .filter(Boolean);

  if (!routes.length) throw new Error("OSRM returned no route");
  const host = new URL(OSRM_BASE).host;
  return {
    provider: `OSRM (${host})`,
    attribution:
      host === "routing.openstreetmap.de"
        ? "Rutas: OSRM · FOSSGIS e.V. · Datos © OpenStreetMap"
        : "Rutas: OSRM · Datos © OpenStreetMap",
    trafficAware: false,
    routes,
  };
}

/** Names of the two longest streets of a route, e.g. "vía Av. Insurgentes". */
function mainStreets(steps: RouteStep[]) {
  const totals = new Map<string, number>();
  for (const step of steps) {
    if (!step.name) continue;
    totals.set(step.name, (totals.get(step.name) ?? 0) + step.distance);
  }
  const names = [...totals.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([name]) => name);
  return names.length ? `vía ${names.join(" y ")}` : "Ruta por calles";
}

export async function getRoute(
  from: LngLat,
  to: LngLat,
): Promise<RouteResponse> {
  const providers: (() => Promise<RouteResponse>)[] = [];
  if (ORS_KEY) providers.push(() => orsRoute(from, to));
  providers.push(() => osrmRoute(from, to));

  let lastError: unknown;
  for (const provider of providers) {
    try {
      return await provider();
    } catch (error) {
      lastError = error;
      console.warn("[route] provider failed:", String(error));
    }
  }
  throw lastError ?? new Error("No routing provider available");
}

/* ───────────── Geocoding ───────────── */

function labelFromPhoton(p: Record<string, string | undefined>) {
  const first = [
    p.name,
    p.street && p.housenumber ? `${p.street} ${p.housenumber}` : p.street,
  ]
    .filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i)
    .join(", ");
  const area = [p.district ?? p.locality, p.city].filter(Boolean).join(", ");
  return [first, area].filter(Boolean).join(" · ");
}

async function photonSearch(q: string): Promise<GeocodeResult[]> {
  const b = MAZATLAN_BBOX;
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=6&lat=23.24&lon=-106.42&bbox=${b.minLng},${b.minLat},${b.maxLng},${b.maxLat}`;
  const data = await getJson(url);
  return (data.features ?? []).map(
    (f: {
      geometry: { coordinates: [number, number] };
      properties: Record<string, string>;
    }) => ({
      label: labelFromPhoton(f.properties) || q,
      lng: f.geometry.coordinates[0],
      lat: f.geometry.coordinates[1],
    }),
  );
}

async function nominatimSearch(q: string): Promise<GeocodeResult[]> {
  const b = MAZATLAN_BBOX;
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(`${q}, Mazatlán, Sinaloa`)}&format=jsonv2&limit=6&countrycodes=mx&accept-language=es&viewbox=${b.minLng},${b.maxLat},${b.maxLng},${b.minLat}&bounded=1`;
  const data = await getJson(url);
  return (data ?? []).map(
    (r: { display_name: string; lat: string; lon: string }) => ({
      label: r.display_name.split(",").slice(0, 3).join(","),
      lat: Number(r.lat),
      lng: Number(r.lon),
    }),
  );
}

async function orsSearch(q: string): Promise<GeocodeResult[]> {
  const b = MAZATLAN_BBOX;
  const url = `https://api.openrouteservice.org/geocode/search?api_key=${ORS_KEY}&text=${encodeURIComponent(q)}&size=6&boundary.rect.min_lon=${b.minLng}&boundary.rect.min_lat=${b.minLat}&boundary.rect.max_lon=${b.maxLng}&boundary.rect.max_lat=${b.maxLat}&lang=es`;
  const data = await getJson(url);
  return (data.features ?? []).map(
    (f: {
      geometry: { coordinates: [number, number] };
      properties: { label: string };
    }) => ({
      label: f.properties.label,
      lng: f.geometry.coordinates[0],
      lat: f.geometry.coordinates[1],
    }),
  );
}

export async function geocode(q: string): Promise<GeocodeResult[]> {
  const chain: ((q: string) => Promise<GeocodeResult[]>)[] = [];
  if (ORS_KEY) chain.push(orsSearch);
  chain.push(photonSearch, nominatimSearch);
  for (const search of chain) {
    try {
      const results = (await search(q)).filter(
        (r) =>
          Number.isFinite(r.lat) &&
          Number.isFinite(r.lng) &&
          inArea(r, MAZATLAN_BBOX),
      );
      if (results.length) return results;
    } catch (error) {
      console.warn("[geocode] provider failed:", String(error));
    }
  }
  return [];
}
