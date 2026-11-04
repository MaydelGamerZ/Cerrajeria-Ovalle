import { geocode } from "@/lib/routing/providers";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const q = (new URL(request.url).searchParams.get("q") ?? "").trim();
  if (q.length < 3 || q.length > 120) {
    return NextResponse.json(
      {
        error: "Escribe una dirección o lugar de Mazatlán.",
        code: "bad_query",
      },
      { status: 400 },
    );
  }
  const results = await geocode(q);
  return NextResponse.json(
    { results },
    {
      headers: {
        "Cache-Control":
          "public, s-maxage=86400, stale-while-revalidate=604800",
      },
    },
  );
}
