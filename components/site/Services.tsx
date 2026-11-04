"use client";

import { businesses } from "@/data/businesses";
import { services } from "@/data/services";
import { phoneHref, serviceMessage, whatsappHref } from "@/lib/contact";
import {
  ArrowUpRight,
  Check,
  Copy,
  Cpu,
  Info,
  KeyRound,
  Layers,
  LockKeyholeOpen,
  type LucideIcon,
  MessageCircle,
  Nfc,
  Phone,
  RadioTower,
  RefreshCw,
  Wrench,
  X,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
} from "motion/react";
import Image from "next/image";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { EASE, Reveal, SectionHead } from "./ui";

const business = businesses[0];

export const SERVICE_ICONS: Record<string, LucideIcon> = {
  duplicado: Copy,
  chip: Cpu,
  controles: RadioTower,
  inteligentes: Nfc,
  "desde-cero": KeyRound,
  apertura: LockKeyholeOpen,
  reparacion: Wrench,
  carcasas: Layers,
  sincronizacion: RefreshCw,
};

/** Real photos from the Facebook page that illustrate each service. */
const SERVICE_PHOTOS: Record<string, { src: string; alt: string }> = {
  duplicado: {
    src: "/images/gallery/fb-llave-renault.webp",
    alt: "Llave original y llave nueva frente al volante de un automóvil",
  },
  chip: {
    src: "/images/gallery/fb-llave-fiat.webp",
    alt: "Llave con chip frente al volante de un automóvil",
  },
  controles: {
    src: "/images/gallery/fb-controles-ford.webp",
    alt: "Llaves con control integrado frente al volante de una camioneta",
  },
  inteligentes: {
    src: "/images/gallery/fb-llaves-honda.webp",
    alt: "Llaves inteligentes de presencia frente al tablero encendido",
  },
  sincronizacion: {
    src: "/images/gallery/fb-programacion-modulo.webp",
    alt: "Módulo electrónico conectado a un equipo programador",
  },
};

function ServiceCard({
  index,
  onOpen,
}: {
  index: number;
  onOpen: () => void;
}) {
  const service = services[index];
  const Icon = SERVICE_ICONS[service.id] ?? KeyRound;
  const photo = SERVICE_PHOTOS[service.id];
  const mx = useMotionValue(50);
  const my = useMotionValue(50);
  const glow = useMotionTemplate`radial-gradient(360px circle at ${mx}% ${my}%, rgba(6, 189, 146, 0.22), transparent 70%)`;

  return (
    <Reveal
      delay={(index % 3) * 0.07}
      className={`card ${photo ? "card-photo" : "card-plain"} card-${service.id}`}
    >
      <button
        type="button"
        className="card-btn"
        onClick={onOpen}
        aria-haspopup="dialog"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          mx.set(((e.clientX - r.left) / r.width) * 100);
          my.set(((e.clientY - r.top) / r.height) * 100);
        }}
      >
        {photo && (
          <span className="card-media">
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw"
            />
          </span>
        )}
        <motion.span
          className="card-glow"
          style={{ background: glow }}
          aria-hidden="true"
        />
        <span className="card-top">
          <span className="card-ic">
            <Icon size={22} aria-hidden="true" />
          </span>
          <span className="card-n">{String(index + 1).padStart(2, "0")}</span>
        </span>
        <span className="card-body">
          <span className="card-t">{service.title}</span>
          <span className="card-d">{service.tagline}</span>
          <span className="card-more">
            Ver detalles <ArrowUpRight size={16} aria-hidden="true" />
          </span>
        </span>
      </button>
    </Reveal>
  );
}

export function ServiceDrawer({
  serviceId,
  onClose,
}: {
  serviceId: string;
  onClose: () => void;
}) {
  const index = services.findIndex((s) => s.id === serviceId);
  const service = services[index];
  const Icon = SERVICE_ICONS[service.id] ?? KeyRound;
  const photo = SERVICE_PHOTOS[service.id];
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [vehicle, setVehicle] = useState({ brand: "", model: "", year: "" });

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.documentElement.classList.add("lock");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button, input, [tabindex]:not([tabindex="-1"])',
        );
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.classList.remove("lock");
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [onClose]);

  const send = (event: FormEvent) => {
    event.preventDefault();
    window.open(
      whatsappHref(serviceMessage(service.title, vehicle)),
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <motion.div
      className="drawer-wrap"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <button
        type="button"
        className="drawer-bg"
        aria-label="Cerrar"
        onClick={onClose}
        tabIndex={-1}
      />
      <motion.div
        ref={panelRef}
        className="drawer"
        // biome-ignore lint/a11y/useSemanticElements: animated side panel; a native <dialog> fights the slide-in transition.
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.55, ease: EASE }}
      >
        <div className="drawer-head">
          <span className="card-ic">
            <Icon size={22} aria-hidden="true" />
          </span>
          <span className="drawer-n">
            Servicio {String(index + 1).padStart(2, "0")} / 09
          </span>
          <button
            ref={closeRef}
            type="button"
            className="drawer-x"
            onClick={onClose}
            aria-label="Cerrar detalles"
          >
            <X size={22} />
          </button>
        </div>
        {photo && (
          <div className="drawer-photo">
            <Image src={photo.src} alt={photo.alt} fill sizes="480px" />
          </div>
        )}
        <h3 id="drawer-title">{service.title}</h3>
        <p className="drawer-tag">{service.tagline}</p>
        {service.body.map((p) => (
          <p key={p} className="drawer-body">
            {p}
          </p>
        ))}
        {service.items && (
          <>
            <p className="label">{service.listTitle}</p>
            <ul className="drawer-items">
              {service.items.map((item, i) => (
                <motion.li
                  key={item}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: 0.25 + i * 0.06,
                    duration: 0.45,
                    ease: EASE,
                  }}
                >
                  <Check size={16} aria-hidden="true" />
                  {item}
                </motion.li>
              ))}
            </ul>
          </>
        )}
        {service.note && (
          <p className="note">
            <Info size={16} aria-hidden="true" />
            {service.note}
          </p>
        )}

        <form className="wa-form" onSubmit={send}>
          <p className="wa-form-t">Consulta este servicio por WhatsApp</p>
          <div className="wa-fields">
            <label>
              <span>Marca</span>
              <input
                value={vehicle.brand}
                onChange={(e) =>
                  setVehicle({ ...vehicle, brand: e.target.value })
                }
                placeholder="Ej. Nissan"
                autoComplete="off"
              />
            </label>
            <label>
              <span>Modelo</span>
              <input
                value={vehicle.model}
                onChange={(e) =>
                  setVehicle({ ...vehicle, model: e.target.value })
                }
                placeholder="Ej. Versa"
                autoComplete="off"
              />
            </label>
            <label>
              <span>Año</span>
              <input
                value={vehicle.year}
                onChange={(e) =>
                  setVehicle({
                    ...vehicle,
                    year: e.target.value.replace(/\D/g, "").slice(0, 4),
                  })
                }
                placeholder="Ej. 2018"
                inputMode="numeric"
                autoComplete="off"
              />
            </label>
          </div>
          <p className="wa-preview">
            “{serviceMessage(service.title, vehicle)}”
          </p>
          <button type="submit" className="btn btn-primary">
            <MessageCircle size={18} aria-hidden="true" />
            Abrir WhatsApp con este mensaje
          </button>
          <p className="wa-small">
            Se abrirá WhatsApp con el mensaje listo; tú decides cuándo enviarlo.
            Puedes adjuntar fotos de tu llave o control en la conversación.
          </p>
        </form>

        <div className="drawer-cta">
          {[business.phone, business.alternatePhone].map((phone) => (
            <a
              key={phone}
              href={phoneHref(phone)}
              className="btn btn-outline btn-sm"
            >
              <Phone size={16} aria-hidden="true" />
              {phone}
            </a>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Services({
  open,
  onOpen,
  onClose,
}: {
  open: string | null;
  onOpen: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <section
      id="servicios"
      className="sec sec-services"
      aria-labelledby="sv-title"
    >
      <div className="wrap">
        <SectionHead
          id="sv-title"
          label="Nuestros servicios"
          title="Soluciones para las llaves y controles de tu automóvil"
          lead="Te ayudamos a recuperar el acceso a tu vehículo, obtener una nueva llave o resolver fallas en controles y sistemas de acceso. Toca un servicio para ver los detalles."
        />
        <div className="cards">
          {services.map((service, index) => (
            <ServiceCard
              key={service.id}
              index={index}
              onOpen={() => onOpen(service.id)}
            />
          ))}
        </div>
      </div>
      <AnimatePresence>
        {open && <ServiceDrawer serviceId={open} onClose={onClose} />}
      </AnimatePresence>
    </section>
  );
}
