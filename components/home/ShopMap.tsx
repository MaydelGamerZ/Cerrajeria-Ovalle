"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { LocateFixed, Minus, Navigation, Plus, Store } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";

type LatLng = { lat: number; lng: number };

type Props = {
  shop: LatLng;
  name: string;
  address: string;
  directionsUrl: string;
};

const shopIcon = L.divIcon({
  className: "map-pin",
  html: '<span class="map-pin-pulse"></span><span class="map-pin-head"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg></span>',
  iconSize: [48, 48],
  iconAnchor: [24, 44],
  popupAnchor: [0, -40],
});

const userIcon = L.divIcon({
  className: "map-user",
  html: '<span class="map-user-dot"></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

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

function MapControls({
  shop,
  user,
  onLocate,
  locating,
}: {
  shop: LatLng;
  user: LatLng | null;
  onLocate: () => void;
  locating: boolean;
}) {
  const map = useMap();

  useEffect(() => {
    if (user) {
      map.flyToBounds(L.latLngBounds([shop, user]).pad(0.35), {
        duration: 1.2,
      });
    }
  }, [map, shop, user]);

  return (
    <div className="map-controls">
      <button
        type="button"
        onClick={() => map.zoomIn()}
        aria-label="Acercar mapa"
      >
        <Plus size={18} />
      </button>
      <button
        type="button"
        onClick={() => map.zoomOut()}
        aria-label="Alejar mapa"
      >
        <Minus size={18} />
      </button>
      <button
        type="button"
        onClick={() => map.flyTo(shop, 17, { duration: 1 })}
        aria-label="Centrar en la cerrajería"
      >
        <Store size={18} />
      </button>
      <button
        type="button"
        onClick={onLocate}
        aria-label="Mostrar mi ubicación y la distancia"
        disabled={locating}
      >
        <LocateFixed size={18} />
      </button>
    </div>
  );
}

function EnableScrollZoomOnFocus() {
  const map = useMap();
  useEffect(() => {
    const enable = () => map.scrollWheelZoom.enable();
    const disable = () => map.scrollWheelZoom.disable();
    map.on("click focus", enable);
    map.on("mouseout blur", disable);
    return () => {
      map.off("click focus", enable);
      map.off("mouseout blur", disable);
    };
  }, [map]);
  return null;
}

export default function ShopMap({ shop, name, address, directionsUrl }: Props) {
  const [user, setUser] = useState<LatLng | null>(null);
  const [locating, setLocating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const markerRef = useRef<L.Marker>(null);

  const locate = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setMessage("Tu navegador no comparte ubicación. Usa “Cómo llegar”.");
      return;
    }
    setLocating(true);
    setMessage("Buscando tu ubicación…");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const next = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setUser(next);
        setLocating(false);
        const km = distanceKm(next, shop);
        setMessage(
          km < 1
            ? `Estás a unos ${Math.round(km * 1000)} m en línea recta.`
            : `Estás a ${km.toFixed(1)} km en línea recta.`,
        );
      },
      () => {
        setLocating(false);
        setMessage(
          "No pudimos ver tu ubicación. Activa el permiso o usa “Cómo llegar”.",
        );
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }, [shop]);

  return (
    <div className="shop-map">
      <MapContainer
        center={shop}
        zoom={16}
        scrollWheelZoom={false}
        zoomControl={false}
        className="shop-map-canvas"
        whenReady={() => {
          window.setTimeout(() => markerRef.current?.openPopup(), 600);
        }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          subdomains="abcd"
          maxZoom={20}
        />
        <Marker position={shop} icon={shopIcon} ref={markerRef}>
          <Popup>
            <strong className="map-popup-title">{name}</strong>
            <span className="map-popup-address">{address}</span>
            <a
              className="map-popup-link"
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Cómo llegar
            </a>
          </Popup>
        </Marker>
        {user && (
          <>
            <Marker position={user} icon={userIcon} />
            <Polyline
              positions={[user, shop]}
              pathOptions={{
                color: "#0E5F6B",
                weight: 3,
                dashArray: "6 8",
              }}
            />
          </>
        )}
        <MapControls
          shop={shop}
          user={user}
          onLocate={locate}
          locating={locating}
        />
        <EnableScrollZoomOnFocus />
      </MapContainer>
      <div className="map-footer">
        <p aria-live="polite">
          {message ??
            "Toca el mapa para moverte. El botón de ubicación te dice qué tan lejos estás."}
        </p>
        <a
          className="btn btn-sea"
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Navigation size={17} aria-hidden="true" /> Cómo llegar
        </a>
      </div>
    </div>
  );
}
