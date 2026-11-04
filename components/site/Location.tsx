"use client";

import { businesses } from "@/data/businesses";
import { dayNames, weeklyHours } from "@/data/situations";
import { phoneHref } from "@/lib/contact";
import { Clock3, MapPin, Phone } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Reveal, SectionHead, useOpenStatus } from "./ui";

const LiveMap = dynamic(() => import("@/components/map/LiveMap"), {
  ssr: false,
  loading: () => (
    <div className="lm">
      <div className="lm-loading">
        <span className="lm-spinner" />
        <span>Cargando mapa…</span>
      </div>
    </div>
  ),
});

const business = businesses[0];

const fmtHour = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  return `${h % 12 === 0 ? 12 : h % 12}:00 ${h < 12 ? "a. m." : "p. m."}`;
};

export default function Location() {
  const status = useOpenStatus();
  const today = status?.weekday;
  const order = [1, 2, 3, 4, 5, 6, 0];

  return (
    <section id="ubicacion" className="sec loc" aria-labelledby="loc-title">
      <div className="wrap">
        <SectionHead
          id="loc-title"
          label="Ubicación y contacto"
          title="Visítanos en Mazatlán, Sinaloa"
          lead="Traza la ruta real por las calles desde tu ubicación o desde cualquier dirección de Mazatlán."
          light
        />
      </div>
      <div className="wrap loc-grid">
        <Reveal className="loc-map" y={30}>
          <LiveMap
            shop={business.coordinates}
            name="Cerrajería Ovalle Automotriz"
            address={business.address}
          />
        </Reveal>
        <Reveal className="loc-panel" y={40} delay={0.1}>
          <div className="loc-row">
            <MapPin size={20} aria-hidden="true" />
            <div>
              <h3>Cerrajería Ovalle Automotriz</h3>
              <p>
                Av. Francisco Solís 07, esq. con División del Norte, col.
                Francisco Villa, C.P. 82127, Mazatlán, Sin.
              </p>
            </div>
          </div>
          <div className="loc-row">
            <Phone size={20} aria-hidden="true" />
            <div className="loc-phones">
              {[business.phone, business.alternatePhone].map((phone) => (
                <a key={phone} href={phoneHref(phone)}>
                  {phone}
                </a>
              ))}
            </div>
          </div>
          <div className="loc-row">
            <Clock3 size={20} aria-hidden="true" />
            <div className="loc-hours-w">
              {status && (
                <p
                  className={`loc-status ${status.open ? "is-open" : "is-closed"}`}
                >
                  <span className="pill-dot" />
                  {status.message}
                </p>
              )}
              <ul className="loc-hours">
                {order.map((day) => {
                  const hours = weeklyHours[day];
                  return (
                    <li
                      key={day}
                      className={today === day ? "is-today" : undefined}
                    >
                      <span>{dayNames[day]}</span>
                      <span>
                        {hours
                          ? `${fmtHour(hours.open)} – ${fmtHour(hours.close)}`
                          : "Cerrado"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
          <figure className="facade">
            <Image
              src="/images/business/fachada.webp"
              alt={business.images.storefrontAlt}
              width={450}
              height={600}
              sizes="120px"
            />
            <figcaption>
              Busca el muro verde con el letrero azul de Cerrajería Ovalle
              Automotriz sobre la Av. Francisco Solís.
            </figcaption>
          </figure>
          <p className="loc-small">
            Te recomendamos confirmar el horario y la disponibilidad del
            servicio antes de acudir.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
