import { businesses } from "@/data/businesses";
import { ORIGIN_AREA, getRoute, inArea } from "@/lib/routing/providers";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const shop = businesses[0].coordinates;

function parsePoint(value: string | null) {
  if (!value) return null;
  const [lat, lng] = value.split(",").map(Number);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  // ~11 m precision: enough for routing and better for cache hits/privacy.
  return { lat: Number(lat.toFixed(4)), lng: Number(lng.toFixed(4)) };
}

export async function GET(request: Request) {
  const from = parsePoint(new URL(request.url).searchParams.get("from"));
  if (!from) {
    return NextResponse.json(
      { error: "Punto de partida no válido.", code: "bad_origin" },
      { status: 400 },
    );
  }
  if (!inArea(from, ORIGIN_AREA)) {
    return NextResponse.json(
      {
        error:
          "Tu punto de partida está fuera de la zona de Mazatlán. Abre la ruta en Google Maps para viajes largos.",
        code: "out_of_area",
      },
      { status: 422 },
    );
  }

  try {
    const result = await getRoute([from.lng, from.lat], [shop.lng, shop.lat]);
    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600",
      },
    });
  } catch {
    return NextResponse.json(
      {
        error: "El servicio de rutas no respondió. Intenta de nuevo.",
        code: "provider_unavailable",
      },
      { status: 502 },
    );
  }
}
