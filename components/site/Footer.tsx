"use client";

import { businesses } from "@/data/businesses";
import {
  DEFAULT_WA_MESSAGE,
  DIRECTIONS_EVENT,
  SOCIAL,
  googleDirectionsUrl,
  phoneHref,
  whatsappHref,
} from "@/lib/contact";
import { MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { motion, useScroll, useSpring } from "motion/react";
import { NAV } from "./Header";
import { Logo, Reveal } from "./ui";

const business = businesses[0];
const phones = [business.phone, business.alternatePhone];

/** Scrolls to the map and opens its directions panel. */
export function openDirections() {
  document.getElementById("ubicacion")?.scrollIntoView({ behavior: "smooth" });
  window.setTimeout(
    () => window.dispatchEvent(new Event(DIRECTIONS_EVENT)),
    500,
  );
}

export function Closing() {
  return (
    <section id="contacto" className="close" aria-labelledby="close-title">
      <div className="wrap close-in">
        <div>
          <Reveal>
            <h2 id="close-title" className="close-title">
              Tu vehículo necesita una solución; nosotros podemos ayudarte
            </h2>
            <p className="close-lead">
              Escríbenos con la marca, modelo y año de tu automóvil, o llámanos
              a cualquiera de nuestras líneas.
            </p>
            <p className="close-addr">
              <MapPin size={16} aria-hidden="true" />
              Av. Francisco Solís 07, col. Francisco Villa, Mazatlán
            </p>
          </Reveal>
        </div>
        <Reveal delay={0.08} className="close-cta">
          <a
            href={whatsappHref(DEFAULT_WA_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className="close-big is-wa"
          >
            <MessageCircle aria-hidden="true" />
            <span>
              <small>WhatsApp</small>
              {business.phone}
            </span>
          </a>
          {phones.map((phone) => (
            <a key={phone} href={phoneHref(phone)} className="close-big">
              <Phone aria-hidden="true" />
              <span>
                <small>Llamar</small>
                {phone}
              </span>
            </a>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="ft">
      <div className="wrap ft-in">
        <div className="ft-brand">
          <Logo sizes="150px" />
          <p>
            Cerrajería Ovalle Automotriz · Cerrajería automotriz en Mazatlán,
            Sinaloa, desde 1980.
          </p>
        </div>
        <div className="ft-col">
          <p className="ft-h">Visítanos</p>
          <address>
            Av. Francisco Solís 07, esq. con División del Norte
            <br />
            Col. Francisco Villa, C.P. 82127
            <br />
            Mazatlán, Sinaloa, México
          </address>
          <a
            href={googleDirectionsUrl()}
            target="_blank"
            rel="noopener noreferrer"
          >
            Obtener indicaciones ↗
          </a>
        </div>
        <div className="ft-col">
          <p className="ft-h">Horario</p>
          {business.hours.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <div className="ft-col">
          <p className="ft-h">Contacto</p>
          {phones.map((phone) => (
            <a key={phone} href={phoneHref(phone)}>
              Tel. {phone}
            </a>
          ))}
          <a
            href={whatsappHref(DEFAULT_WA_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp {business.phone}
          </a>
          {SOCIAL.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {s.label} ↗
            </a>
          ))}
        </div>
        <nav className="ft-col" aria-label="Secciones">
          <p className="ft-h">Secciones</p>
          {NAV.map(([label, id]) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
        </nav>
      </div>
      <div className="wrap ft-bottom">
        <span>
          © {new Date().getFullYear()} Cerrajería Ovalle Automotriz. Todos los
          derechos reservados.
        </span>
        <span>
          Mapa: © OpenStreetMap · OpenFreeMap · Rutas: OSRM/FOSSGIS. Modelo 3D
          ilustrativo.
        </span>
      </div>
    </footer>
  );
}

export function MobileBar() {
  return (
    <nav className="mbar" aria-label="Contacto rápido">
      <a href={phoneHref(business.phone)}>
        <Phone size={19} aria-hidden="true" />
        Llamar
      </a>
      <a
        href={whatsappHref(DEFAULT_WA_MESSAGE)}
        target="_blank"
        rel="noopener noreferrer"
        className="is-wa"
      >
        <MessageCircle size={19} aria-hidden="true" />
        WhatsApp
      </a>
      <button type="button" onClick={openDirections}>
        <Navigation size={19} aria-hidden="true" />
        Cómo llegar
      </button>
    </nav>
  );
}

export function ScrollBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });
  return (
    <motion.div className="progress" style={{ scaleX }} aria-hidden="true" />
  );
}
