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
  accent: "brass" | "blue";
  images: {
    storefront: string;
    storefrontAlt: string;
    service: string;
    serviceAlt: string;
  };
};
