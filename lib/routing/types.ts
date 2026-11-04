export type LngLat = [number, number];

export type RouteStep = {
  instruction: string;
  distance: number;
  duration: number;
  name: string;
  type: string;
  modifier?: string;
  location: LngLat;
};

export type RouteOption = {
  /** Distance in meters reported by the routing engine. */
  distance: number;
  /** Duration in seconds reported by the routing engine (no live traffic). */
  duration: number;
  geometry: { type: "LineString"; coordinates: LngLat[] };
  steps: RouteStep[];
  summary: string;
};

export type RouteResponse = {
  provider: string;
  attribution: string;
  trafficAware: false;
  routes: RouteOption[];
};

export type GeocodeResult = {
  label: string;
  lat: number;
  lng: number;
};

export type ApiError = { error: string; code: string };
