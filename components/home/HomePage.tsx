"use client";

import KeyCut from "@/components/home/KeyCut";
import { businesses } from "@/data/businesses";
import { completedWorks } from "@/data/completedWorks";
import { faqs } from "@/data/faq";
import { historySection, historyTimeline } from "@/data/history";
import { automotiveServices } from "@/data/services";
import { dayNames, situations, weeklyHours } from "@/data/situations";
import { type OpenStatus, getOpenStatus } from "@/lib/openStatus";
import {
  Battery,
  CarFront,
  Check,
  Clock3,
  Cpu,
  KeyRound,
  LockKeyholeOpen,
  MapPin,
  Menu,
  Navigation,
  Phone,
  Plus,
  RadioTower,
  Wrench,
  X,
} from "lucide-react";
import {
  AnimatePresence,
  MotionConfig,
  type Variants,
  motion,
  useScroll,
  useSpring,
} from "motion/react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const ShopMap = dynamic(() => import("@/components/home/ShopMap"), {
  ssr: false,
  loading: () => <div className="shop-map-skeleton">Cargando mapa…</div>,
});

const business = businesses[0];
const EASE_OUT = [0.2, 0.8, 0.2, 1] as const;
const phoneHref = (phone: string) => `tel:+52${phone.replaceAll(" ", "")}`;

const navigation = [
  ["Servicios", "servicios"],
  ["Historia", "historia"],
  ["Ubicación", "ubicacion"],
  ["Preguntas", "preguntas"],
] as const;

const serviceGroups = [
  {
    title: "Aperturas",
    icon: LockKeyholeOpen,
    items: automotiveServices.slice(0, 2),
  },
  {
    title: "Llaves",
    icon: KeyRound,
    items: [
      automotiveServices[2],
      automotiveServices[3],
      automotiveServices[8],
      automotiveServices[10],
    ],
  },
  {
    title: "Chips y controles",
    icon: Cpu,
    items: [
      automotiveServices[4],
      automotiveServices[5],
      automotiveServices[6],
      automotiveServices[7],
      automotiveServices[9],
    ],
  },
];

const workIcons = [KeyRound, RadioTower, Cpu, CarFront, Wrench, Battery];

const hoursLabel = (day: number) => {
  const hours = weeklyHours[day];
  if (!hours) return "Cerrado";
  const fmt = (m: number) => {
    const h = Math.floor(m / 60);
    return `${h % 12 === 0 ? 12 : h % 12}:00 ${h < 12 ? "a. m." : "p. m."}`;
  };
  return `${fmt(hours.open)} a ${fmt(hours.close)}`;
};

function useOpenStatus() {
  const [status, setStatus] = useState<OpenStatus | null>(null);
  useEffect(() => {
    const update = () => setStatus(getOpenStatus());
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);
  return status;
}

function StatusPill({ status }: { status: OpenStatus | null }) {
  return (
    <span
      className="status-pill"
      data-open={status ? String(status.open) : "unknown"}
    >
      <span className="status-dot" aria-hidden="true" />
      {status ? status.message : "Consultando horario…"}
    </span>
  );
}

function SituationPicker() {
  const [selectedId, setSelectedId] = useState(situations[0].id);
  const selected = situations.find((s) => s.id === selectedId) ?? situations[0];

  return (
    <div className="picker">
      <div className="picker-options" role="tablist" aria-label="Situaciones">
        {situations.map((situation) => {
          const active = situation.id === selectedId;
          return (
            <button
              key={situation.id}
              type="button"
              role="tab"
              id={`tab-${situation.id}`}
              aria-selected={active}
              aria-controls="situation-panel"
              className="picker-option"
              data-active={active}
              onClick={() => setSelectedId(situation.id)}
            >
              {active && (
                <motion.span
                  layoutId="picker-highlight"
                  className="picker-highlight"
                  transition={{ type: "spring", stiffness: 420, damping: 36 }}
                />
              )}
              <span className="picker-option-label">{situation.label}</span>
            </button>
          );
        })}
      </div>
      <div
        className="picker-panel"
        id="situation-panel"
        role="tabpanel"
        aria-labelledby={`tab-${selected.id}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={selected.id}
            className="picker-panel-inner"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <h3>{selected.title}</h3>
            <p className="picker-advice">{selected.advice}</p>
            <div className="picker-columns">
              <div>
                <h4>Lo que hacemos</h4>
                <ul className="tick-list">
                  {selected.services.map((service) => (
                    <li key={service}>
                      <Check size={16} aria-hidden="true" />
                      {service}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4>Ten a la mano</h4>
                <ul className="tick-list tick-list-muted">
                  {selected.bring.map((item) => (
                    <li key={item}>
                      <Plus size={16} aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <a className="btn btn-brass" href={phoneHref(business.phone)}>
              <Phone size={18} aria-hidden="true" /> Llamar y confirmar
            </a>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Timeline() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 75%", "end 55%"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <ol className="timeline" ref={ref}>
      <span className="timeline-rail" aria-hidden="true">
        <motion.span
          className="timeline-rail-fill"
          style={{ scaleY: progress }}
        />
      </span>
      {historyTimeline.map((item) => (
        <li className="timeline-item" key={item.period}>
          <span className="timeline-notch" aria-hidden="true" />
          <p className="timeline-period">{item.period}</p>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
        </li>
      ))}
    </ol>
  );
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="faq-list">
      {faqs.map((faq, index) => {
        const isOpen = open === index;
        return (
          <div className="faq-item" key={faq.question} data-open={isOpen}>
            <h3>
              <button
                type="button"
                id={`faq-q-${index}`}
                aria-expanded={isOpen}
                aria-controls={`faq-a-${index}`}
                onClick={() => setOpen(isOpen ? null : index)}
              >
                <span>{faq.question}</span>
                <motion.span
                  className="faq-icon"
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={{ duration: 0.2 }}
                  aria-hidden="true"
                >
                  <Plus size={20} />
                </motion.span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.section
                  id={`faq-a-${index}`}
                  aria-labelledby={`faq-q-${index}`}
                  className="faq-answer"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  <p>{faq.answer}</p>
                </motion.section>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

export default function HomePage() {
  const status = useOpenStatus();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const heroLine: Variants = {
    hidden: { opacity: 0, y: 28 },
    show: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: 0.15 + i * 0.1,
        duration: 0.6,
        ease: EASE_OUT,
      },
    }),
  };

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <header className="site-header" data-scrolled={scrolled || menuOpen}>
        <div className="wrap header-row">
          <a
            href="#inicio"
            className="brand"
            aria-label="Cerrajería Ovalle, inicio"
          >
            <Image
              src="/images/logo/logo-cerrajeria-ovalle.png"
              alt=""
              width={132}
              height={75}
              priority
              className="brand-logo"
            />
          </a>
          <nav className="nav-desktop" aria-label="Principal">
            {navigation.map(([label, id]) => (
              <a key={id} href={`#${id}`}>
                {label}
              </a>
            ))}
          </nav>
          <a
            className="btn btn-brass btn-compact header-call"
            href={phoneHref(business.phone)}
          >
            <Phone size={16} aria-hidden="true" />
            <span>{business.phone}</span>
          </a>
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              id="menu-mobile"
              className="nav-mobile"
              aria-label="Menú"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <div className="wrap">
                {[...navigation, ["Contacto", "contacto"] as const].map(
                  ([label, id]) => (
                    <a
                      key={id}
                      href={`#${id}`}
                      onClick={() => setMenuOpen(false)}
                    >
                      {label}
                    </a>
                  ),
                )}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main id="contenido">
        <section id="inicio" className="hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <motion.p
                className="hero-kicker"
                variants={heroLine}
                initial="hidden"
                animate="show"
                custom={0}
              >
                Cerrajería automotriz en Mazatlán
              </motion.p>
              <motion.h1
                variants={heroLine}
                initial="hidden"
                animate="show"
                custom={1}
              >
                Llaves para tu carro, cortadas aquí desde 1980.
              </motion.h1>
              <motion.p
                className="hero-lead"
                variants={heroLine}
                initial="hidden"
                animate="show"
                custom={2}
              >
                Abrimos vehículos, fabricamos y duplicamos llaves, y programamos
                chips y controles. Un oficio que empezó José Ovalle Durán y hoy
                sigue en la colonia Francisco Villa.
              </motion.p>
              <motion.div
                className="hero-actions"
                variants={heroLine}
                initial="hidden"
                animate="show"
                custom={3}
              >
                <a
                  className="btn btn-brass btn-large"
                  href={phoneHref(business.phone)}
                >
                  <Phone size={19} aria-hidden="true" /> Llamar al{" "}
                  {business.phone}
                </a>
                <a className="btn btn-outline btn-large" href="#ubicacion">
                  <MapPin size={19} aria-hidden="true" /> Ver ubicación
                </a>
              </motion.div>
              <motion.div
                className="hero-status"
                variants={heroLine}
                initial="hidden"
                animate="show"
                custom={4}
              >
                <StatusPill status={status} />
                <span className="hero-address">
                  Av. Francisco Solís 07, Francisco Villa
                </span>
              </motion.div>
            </div>
            <div className="hero-art">
              <KeyCut />
            </div>
          </div>
        </section>

        <section
          className="section section-steel"
          aria-labelledby="picker-title"
        >
          <div className="wrap">
            <div className="section-head">
              <h2 id="picker-title">¿Qué le pasó a tu llave?</h2>
              <p>
                Elige lo más parecido a tu caso y te decimos qué hacemos y qué
                datos tener a la mano cuando llames.
              </p>
            </div>
            <SituationPicker />
          </div>
        </section>

        <section
          id="servicios"
          className="section"
          aria-labelledby="servicios-title"
        >
          <div className="wrap services-grid">
            <div className="services-intro">
              <h2 id="servicios-title">Servicios para tu vehículo</h2>
              <p>{business.description}</p>
              <div className="services-photo">
                <Image
                  src={business.images.service}
                  alt={business.images.serviceAlt}
                  fill
                  sizes="(max-width: 900px) 100vw, 40vw"
                />
              </div>
              <p className="fine-print">
                La compatibilidad depende de la marca, el modelo y el año.
                Confírmala por teléfono antes de venir.
              </p>
            </div>
            <div className="services-groups">
              {serviceGroups.map((group) => (
                <div className="service-group" key={group.title}>
                  <div className="service-group-head">
                    <span className="service-icon">
                      <group.icon size={22} aria-hidden="true" />
                    </span>
                    <h3>{group.title}</h3>
                  </div>
                  <ul className="tick-list">
                    {group.items.map((item) => (
                      <li key={item}>
                        <Check size={16} aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <div className="wrap works">
            <h3 className="works-title">Lo que más nos piden</h3>
            <ul className="works-list">
              {completedWorks.map((work, index) => {
                const Icon = workIcons[index % workIcons.length];
                return (
                  <li key={work.title} className="work">
                    <Icon size={22} aria-hidden="true" />
                    <div>
                      <strong>{work.title}</strong>
                      <span>{work.description}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section
          id="historia"
          className="section section-ink"
          aria-labelledby="historia-title"
        >
          <div className="wrap history-grid">
            <div className="history-intro">
              <h2 id="historia-title">{historySection.title}</h2>
              <p className="history-lead">{historySection.lead}</p>
              <figure className="founder">
                <div className="founder-photo">
                  <Image
                    src={historySection.founder.image}
                    alt={historySection.founder.imageAlt}
                    fill
                    sizes="(max-width: 900px) 80vw, 340px"
                  />
                </div>
                <figcaption>
                  <strong>{historySection.founder.name}</strong>
                  <span>{historySection.founder.role}</span>
                </figcaption>
              </figure>
            </div>
            <div>
              <Timeline />
              <p className="history-continuity">{historySection.continuity}</p>
            </div>
          </div>
        </section>

        <section
          className="section section-steel"
          aria-labelledby="pasos-title"
        >
          <div className="wrap">
            <div className="section-head">
              <h2 id="pasos-title">Antes de venir</h2>
              <p>
                Tres pasos para que lleguemos a la solución correcta a la
                primera.
              </p>
            </div>
            <ol className="steps">
              {[
                [
                  "Identifica el caso",
                  "Llave, control, chip, presencia o apertura del vehículo.",
                ],
                [
                  "Ten los datos del vehículo",
                  "Marca, modelo y año nos ayudan a confirmar la solución.",
                ],
                [
                  "Llámanos",
                  "Confirmamos disponibilidad y horario antes de que vengas.",
                ],
              ].map(([title, text], index) => (
                <li className="step" key={title}>
                  <span className="step-number" aria-hidden="true">
                    {index + 1}
                  </span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section
          id="ubicacion"
          className="section"
          aria-labelledby="ubicacion-title"
        >
          <div className="wrap">
            <div className="section-head">
              <h2 id="ubicacion-title">Visítanos en la Francisco Villa</h2>
              <p>{business.address}</p>
            </div>
            <div className="location-grid">
              <ShopMap
                shop={business.coordinates}
                name={business.name}
                address={business.address}
                directionsUrl={business.directionsUrl}
              />
              <aside className="location-card" aria-label="Horario y contacto">
                <div className="storefront">
                  <Image
                    src={business.images.storefront}
                    alt={business.images.storefrontAlt}
                    fill
                    sizes="(max-width: 900px) 100vw, 380px"
                  />
                </div>
                <div className="location-body">
                  <div className="location-hours-head">
                    <Clock3 size={18} aria-hidden="true" />
                    <h3>Horario</h3>
                  </div>
                  <StatusPill status={status} />
                  <table className="hours">
                    <caption className="sr-only">Horario semanal</caption>
                    <tbody>
                      {[1, 2, 3, 4, 5, 6, 0].map((day) => (
                        <tr key={day} data-today={status?.weekday === day}>
                          <th scope="row">{dayNames[day]}</th>
                          <td>{hoursLabel(day)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="location-phones">
                    <a href={phoneHref(business.phone)}>
                      <Phone size={16} aria-hidden="true" /> {business.phone}
                    </a>
                    <a href={phoneHref(business.alternatePhone)}>
                      <Phone size={16} aria-hidden="true" />{" "}
                      {business.alternatePhone}
                    </a>
                  </div>
                  <a
                    className="text-link"
                    href={business.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Abrir en Google Maps
                  </a>
                </div>
              </aside>
            </div>
          </div>
        </section>

        <section
          id="preguntas"
          className="section section-steel"
          aria-labelledby="faq-title"
        >
          <div className="wrap faq-grid">
            <div className="section-head">
              <h2 id="faq-title">Preguntas frecuentes</h2>
              <p>
                Si tu duda no está aquí, llámanos: contestamos en horario de
                atención.
              </p>
            </div>
            <Faq />
          </div>
        </section>

        <section
          id="contacto"
          className="contact"
          aria-labelledby="contacto-title"
        >
          <div className="wrap contact-grid">
            <div>
              <h2 id="contacto-title">Llámanos y dinos qué carro es.</h2>
              <p>
                Con la marca, el modelo y el año te confirmamos si tenemos la
                solución y cuándo puedes venir.
              </p>
            </div>
            <div className="contact-phones">
              <a href={phoneHref(business.phone)} className="contact-phone">
                <Phone size={26} aria-hidden="true" />
                <span>{business.phone}</span>
              </a>
              <a
                href={phoneHref(business.alternatePhone)}
                className="contact-phone"
              >
                <Phone size={26} aria-hidden="true" />
                <span>{business.alternatePhone}</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-row">
          <Image
            src="/images/logo/logo-cerrajeria-ovalle.png"
            alt="Cerrajería Ovalle Automotriz Mazatlán"
            width={150}
            height={86}
            className="footer-logo"
          />
          <div className="footer-text">
            <p>Cerrajería Ovalle Automotriz Mazatlán. Fundada en 1980.</p>
            <p>{business.address}</p>
          </div>
          <nav
            id="redes-sociales"
            className="footer-social"
            aria-label="Redes sociales"
          >
            <a
              href="https://www.tiktok.com/@cerrajeriaovalle?_r=1&_t=ZS-98bhKBvHvSy"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M16.6 5.8a4.7 4.7 0 0 0 2.8 1v2.7a7.4 7.4 0 0 1-2.8-.6v5.8a5.3 5.3 0 1 1-4.6-5.2v2.8a2.5 2.5 0 1 0 1.8 2.4V3h2.8v2.8Z" />
              </svg>
              TikTok
            </a>
            <a
              href="https://www.facebook.com/share/1GHxq9U5rx/?mibextid=wwXIfr"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M13.5 21v-7h2.4l.4-2.8h-2.8V9.4c0-.8.2-1.4 1.4-1.4h1.5V5.5c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2h-2.5V14h2.5v7h3Z" />
              </svg>
              Facebook
            </a>
          </nav>
        </div>
      </footer>

      <div className="mobile-bar">
        <a href={phoneHref(business.phone)} className="mobile-bar-call">
          <Phone size={18} aria-hidden="true" /> Llamar
        </a>
        <a
          href={business.directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Navigation size={18} aria-hidden="true" /> Cómo llegar
        </a>
      </div>
    </MotionConfig>
  );
}
