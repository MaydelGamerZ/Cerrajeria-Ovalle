export type BusinessId = "automotive";

export type Business = {
  id: BusinessId;
  name: string;
  shortName: string;
  description: string;
  address: string;
  phone: string;
  alternatePhone: string;
  hours: string[];
  mapsUrl: string;
  directionsUrl: string;
  /** Approximate pin for the interactive map. Adjust if the storefront moves. */
  coordinates: { lat: number; lng: number };
  accent: "brass" | "blue";
  images: {
    storefront: string;
    storefrontAlt: string;
    service: string;
    serviceAlt: string;
  };
};
