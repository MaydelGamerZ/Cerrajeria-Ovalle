import { afterEach, describe, expect, it, vi } from "vitest";
import { serviceMessage, whatsappHref } from "../lib/contact";
import { osrmInstruction } from "../lib/routing/instructions";
import { ORIGIN_AREA, getRoute, inArea } from "../lib/routing/providers";

const shop: [number, number] = [-106.430812, 23.248333];
const origin: [number, number] = [-106.412, 23.233];

/** Shape of a real OSRM answer (trimmed) for a trip inside Mazatlán. */
const osrmFixture = {
  code: "Ok",
  routes: [
    {
      distance: 3281.1,
      duration: 399.6,
      geometry: {
        coordinates: [
          [-106.412011, 23.233003],
          [-106.411811, 23.233762],
          [-106.42, 23.236],
          [-106.429677, 23.238173],
          [-106.430867, 23.248284],
        ],
      },
      legs: [
        {
          steps: [
            {
              distance: 86.5,
              duration: 15,
              name: "Calle Antonio Hernández Cuadras",
              maneuver: { type: "depart", location: [-106.412011, 23.233003] },
            },
            {
              distance: 1930.2,
              duration: 200,
              name: "Avenida Insurgentes",
              maneuver: {
                type: "turn",
                modifier: "left",
                location: [-106.411811, 23.233762],
              },
            },
            {
              distance: 0,
              duration: 0,
              name: "Calle Francisco Solís",
              maneuver: { type: "arrive", location: [-106.430867, 23.248284] },
            },
          ],
        },
      ],
    },
  ],
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("routing", () => {
  it("normalizes an OSRM route that follows the streets", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify(osrmFixture))),
    );
    const result = await getRoute(origin, shop);
    const route = result.routes[0];
    expect(route.distance).toBe(3281.1);
    expect(route.duration).toBe(399.6);
    // A real route has intermediate vertices, never just origin→destination.
    expect(route.geometry.coordinates.length).toBeGreaterThan(2);
    expect(route.steps[1].instruction).toBe(
      "Gira a la izquierda por Avenida Insurgentes",
    );
    expect(route.steps.at(-1)?.instruction).toBe(
      "Llegas a Cerrajería Ovalle Automotriz",
    );
    expect(route.summary).toContain("Avenida Insurgentes");
    expect(result.trafficAware).toBe(false);
  });

  it("fails instead of drawing a straight line when the provider is down", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("busy", { status: 503 })),
    );
    await expect(getRoute(origin, shop)).rejects.toThrow();
  });

  it("rejects provider answers without a usable geometry", async () => {
    const broken = structuredClone(osrmFixture);
    broken.routes[0].geometry.coordinates = [[-106.41, 23.23]];
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify(broken))),
    );
    await expect(getRoute(origin, shop)).rejects.toThrow();
  });

  it("limits origins to the Mazatlán region", () => {
    expect(inArea({ lat: 23.2, lng: -106.42 }, ORIGIN_AREA)).toBe(true);
    expect(inArea({ lat: 19.43, lng: -99.13 }, ORIGIN_AREA)).toBe(false);
  });

  it("builds Spanish instructions for roundabouts", () => {
    expect(
      osrmInstruction(
        { name: "Av. del Mar", maneuver: { type: "roundabout", exit: 2 } },
        false,
      ),
    ).toBe("En la glorieta toma la segunda salida por Av. del Mar");
  });
});

describe("contact", () => {
  it("prepares the WhatsApp message with the vehicle data", () => {
    const text = serviceMessage("Programación de llaves con chip", {
      brand: "Nissan",
      model: "Versa",
      year: "2018",
    });
    expect(text).toBe(
      "Hola, buen día. Quisiera información sobre programación de llaves con chip. Mi automóvil es marca Nissan, modelo Versa, año 2018.",
    );
    expect(whatsappHref(text)).toMatch(
      /^https:\/\/wa\.me\/526691211298\?text=/,
    );
  });
});
