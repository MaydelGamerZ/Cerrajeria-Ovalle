export type BusinessId = "traditional" | "automotive";

export type Business = {
  id: BusinessId;
  name: string;
  shortName: string;
  description: string;
  address: string;
  street: string;
  streetNumber: string;
  addressLocality: string;
  addressRegion: string;
  postalCode: string;
  phone: string;
  alternatePhone: string;
  hours: string[];
  mapsUrl: string;
  accent: "brass" | "blue";
  images: {
    storefront: string;
    storefrontAlt: string;
    service: string;
    serviceAlt: string;
  };
};
