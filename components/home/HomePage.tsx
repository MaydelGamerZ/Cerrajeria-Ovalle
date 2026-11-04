"use client";

import KeyCut from "@/components/home/KeyCut";
import {
  CountUp,
  EASE,
  Magnetic,
  Marquee,
  Reveal,
  ScrollProgress,
  SmoothScroll,
  SplitText,
  Spotlight,
  useLenis,
} from "@/components/home/fx";
import { businesses } from "@/data/businesses";
import { completedWorks } from "@/data/completedWorks";
import { faqs } from "@/data/faq";
import { historySection, historyTimeline } from "@/data/history";
import { automotiveServices } from "@/data/services";
import { dayNames, situations, weeklyHours } from "@/data/situations";
import { type OpenStatus, getOpenStatus } from "@/lib/openStatus";
import {
  ArrowUpRight,
  Battery,
  CarFront,
  Check,
  ChevronDown,
  Clock3,
  Cpu,
  KeyRound,
  LockKeyholeOpen,
  MapPin,
  Navigation,
  Phone,
  Plus,
  RadioTower,
  Wrench,
} from "lucide-react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const ShopMap = dynamic(() => import("@/components/home/ShopMap"), {
  ssr: false,
  loading: () => (
    <div className="smap smap-skeleton">
      <span className="smap-spinner" />
    </div>
  ),
});

const business = businesses[0];
const phoneHref = (phone: string) => `tel:+52${phone.replaceAll(" ", "")}`;
const YEARS = new Date().getFullYear() - 1980;

const navigation = [
  ["Servicios", "servicios"],
  ["Historia", "historia"],
  ["Ubicación", "ubicacion"],
  ["Preguntas", "preguntas"],
] as const;
const NAV_IDS = navigation.map(([, id]) => id);

const serviceGroups = [
  {
    title: "Aperturas",
    text: "Si las llaves se quedaron dentro, abrimos tu vehículo.",
    icon: LockKeyholeOpen,
    items: automotiveServices.slice(0, 2),
  },
  {
    title: "Llaves",
    text: "Nuevas desde cero, duplicados y reparaciones.",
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
    text: "Programación, sincronización y llaves de presencia.",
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

const marqueeItems = [
  "Apertura de vehículos",
  "Llaves desde cero",
  "Duplicados",
  "Chips y transponders",
  "Controles",
  "Llaves de presencia",
  "Carcasas y botones",
];

const workIcons = [KeyRound, RadioTower, Cpu, CarFront, Wrench, Battery];

const hoursLabel = (day: number) => {
  const hours = weeklyHours[day];
  if (!hours) return "Cerrado";
  const fmt = (m: number) => {
    const h = Math.floor(m / 60);
    return `${h % 12 === 0 ? 12 : h % 12}:00 ${h < 12 ? "a. m." : "p. m."}`;
  };
  return `${fmt(hours.open)} – ${fmt(hours.close)}`;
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

function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [ids]);
  return active;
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

/* ---------------- Header ---------------- */
function Header() {
  const active = useActiveSection(NAV_IDS);
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const lenis = useLenis();

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      if (y > 400 && y > last + 4) setHidden(true);
      else if (y < last - 4 || y <= 400) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
    document.documentElement.dataset.menu = open ? "open" : "closed";
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, lenis]);

  return (
    <>
      <motion.header
        className="site-header"
        data-scrolled={scrolled}
        animate={{ y: hidden && !open ? "-140%" : "0%" }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        <div className="header-pill">
          <a
            href="#inicio"
            className="brand"
            aria-label="Cerrajería Ovalle, inicio"
          >
            <Image
              src="/images/logo/logo-cerrajeria-ovalle.png"
              alt=""
              width={120}
              height={68}
              priority
              className="brand-logo"
            />
          </a>
          <nav className="nav-desktop" aria-label="Principal">
            {navigation.map(([label, id]) => (
              <a
                key={id}
                href={`#${id}`}
                data-active={active === id}
                aria-current={active === id ? "location" : undefined}
              >
                {active === id && (
                  <motion.span
                    layoutId="nav-active"
                    className="nav-active"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span>{label}</span>
              </a>
            ))}
          </nav>
          <a
            className="btn btn-brass btn-compact header-call"
            href={phoneHref(business.phone)}
            aria-label={`Llamar al ${business.phone}`}
          >
            <Phone size={16} aria-hidden="true" />
            <span className="header-call-label">{business.phone}</span>
          </a>
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="burger" data-open={open} aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="menu-mobile"
            className="menu-overlay"
            aria-label="Menú"
            initial={{ clipPath: "circle(0% at 92% 6%)" }}
            animate={{ clipPath: "circle(150% at 92% 6%)" }}
            exit={{ clipPath: "circle(0% at 92% 6%)" }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <ul>
              {[...navigation, ["Contacto", "contacto"] as const].map(
                ([label, id], index) => (
                  <motion.li
                    key={id}
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{
                      delay: 0.15 + index * 0.06,
                      duration: 0.6,
                      ease: EASE,
                    }}
                  >
                    <a href={`#${id}`} onClick={() => setOpen(false)}>
                      {label}
                    </a>
                  </motion.li>
                ),
              )}
            </ul>
            <motion.div
              className="menu-foot"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6, ease: EASE }}
            >
              <a
                className="btn btn-brass btn-large"
                href={phoneHref(business.phone)}
              >
                <Phone size={18} aria-hidden="true" /> Llamar al{" "}
                {business.phone}
              </a>
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}

/* ---------------- Hero ---------------- */
function Hero({ status }: { status: OpenStatus | null }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const keyY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const keyRotate = useTransform(scrollYProgress, [0, 1], [0, -14]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotX = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), {
    stiffness: 120,
    damping: 18,
  });
  const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-14, 14]), {
    stiffness: 120,
    damping: 18,
  });

  return (
    <section
      id="inicio"
      ref={ref}
      className="hero"
      onPointerMove={(event) => {
        if (reduce || event.pointerType !== "mouse") return;
        const rect = event.currentTarget.getBoundingClientRect();
        mx.set((event.clientX - rect.left) / rect.width - 0.5);
        my.set((event.clientY - rect.top) / rect.height - 0.5);
      }}
    >
      <div className="aurora" aria-hidden="true">
        <span className="aurora-a" />
        <span className="aurora-b" />
        <span className="aurora-c" />
      </div>
      <div className="hero-grid-bg" aria-hidden="true" />
      <div className="wrap hero-layout">
        <motion.div className="hero-copy" style={{ y: copyY, opacity: fade }}>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <StatusPill status={status} />
          </motion.div>
          <SplitText
            as="h1"
            immediate
            delay={0.1}
            text="Llaves para tu carro, cortadas aquí desde 1980."
          />
          <motion.p
            className="hero-lead"
            initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ delay: 0.75, duration: 0.9, ease: EASE }}
          >
            Abrimos vehículos, fabricamos y duplicamos llaves, y programamos
            chips y controles. Un oficio que empezó José Ovalle Durán y hoy
            sigue en la colonia Francisco Villa, Mazatlán.
          </motion.p>
          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.95, duration: 0.8, ease: EASE }}
          >
            <Magnetic>
              <a
                className="btn btn-brass btn-large btn-shine"
                href={phoneHref(business.phone)}
              >
                <Phone size={19} aria-hidden="true" /> Llamar al{" "}
                {business.phone}
              </a>
            </Magnetic>
            <Magnetic>
              <a className="btn btn-glass btn-large" href="#ubicacion">
                <MapPin size={19} aria-hidden="true" /> Ver ubicación
              </a>
            </Magnetic>
          </motion.div>
        </motion.div>
        <motion.div
          className="hero-art"
          style={{ y: keyY, rotate: keyRotate }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: EASE }}
        >
          <motion.div
            className="hero-tilt"
            style={{ rotateX: rotX, rotateY: rotY, transformPerspective: 900 }}
          >
            <KeyCut />
          </motion.div>
        </motion.div>
      </div>
      <motion.div
        className="wrap stats"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.9, ease: EASE }}
      >
        <div className="stat">
          <strong>
            <CountUp to={YEARS} prefix="+" />
          </strong>
          <span>años en el oficio</span>
        </div>
        <div className="stat">
          <strong>
            <CountUp to={automotiveServices.length} />
          </strong>
          <span>servicios para tu vehículo</span>
        </div>
        <div className="stat">
          <strong>
            <CountUp to={6} />
          </strong>
          <span>días de atención a la semana</span>
        </div>
        <a
          className="scroll-cue"
          href="#situacion"
          aria-label="Bajar a la siguiente sección"
        >
          <ChevronDown size={20} aria-hidden="true" />
        </a>
      </motion.div>
    </section>
  );
}

/* ---------------- Situation picker ---------------- */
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
      <Spotlight
        className="picker-panel glass"
        id="situation-panel"
        role="tabpanel"
        aria-labelledby={`tab-${selected.id}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={selected.id}
            className="picker-panel-inner"
            initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -12, filter: "blur(8px)" }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <h3>{selected.title}</h3>
            <p className="picker-advice">{selected.advice}</p>
            <div className="picker-columns">
              <div>
                <h4>Lo que hacemos</h4>
                <ul className="tick-list">
                  {selected.services.map((service, i) => (
                    <motion.li
                      key={service}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: 0.12 + i * 0.06,
                        ease: EASE,
                        duration: 0.5,
                      }}
                    >
                      <Check size={16} aria-hidden="true" />
                      {service}
                    </motion.li>
                  ))}
                </ul>
              </div>
              <div>
                <h4>Ten a la mano</h4>
                <ul className="tick-list tick-list-muted">
                  {selected.bring.map((item, i) => (
                    <motion.li
                      key={item}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: 0.2 + i * 0.06,
                        ease: EASE,
                        duration: 0.5,
                      }}
                    >
                      <Plus size={16} aria-hidden="true" />
                      {item}
                    </motion.li>
                  ))}
                </ul>
              </div>
            </div>
            <a className="btn btn-brass" href={phoneHref(business.phone)}>
              <Phone size={18} aria-hidden="true" /> Llamar y confirmar
            </a>
          </motion.div>
        </AnimatePresence>
      </Spotlight>
    </div>
  );
}

/* ---------------- Timeline ---------------- */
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
        <motion.li
          className="timeline-item"
          key={item.period}
          initial={{ opacity: 0, x: 30, filter: "blur(6px)" }}
          whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
          viewport={{ once: true, margin: "0px 0px -18% 0px" }}
          transition={{ duration: 0.8, ease: EASE }}
        >
          <span className="timeline-notch" aria-hidden="true" />
          <p className="timeline-period">{item.period}</p>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
        </motion.li>
      ))}
    </ol>
  );
}

function BigYear() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const x = useTransform(scrollYProgress, [0, 1], ["6%", "-30%"]);
  return (
    <div ref={ref} className="big-year" aria-hidden="true">
      <motion.span style={{ x }}>1980 — 1980 — 1980</motion.span>
    </div>
  );
}

/* ---------------- FAQ ---------------- */
function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="faq-list">
      {faqs.map((faq, index) => {
        const isOpen = open === index;
        return (
          <Reveal key={faq.question} delay={index * 0.04} y={20}>
            <div className="faq-item glass" data-open={isOpen}>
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
                    animate={{ rotate: isOpen ? 135 : 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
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
                    transition={{ duration: 0.45, ease: EASE }}
                  >
                    <p>{faq.answer}</p>
                  </motion.section>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}

/* ---------------- Page ---------------- */
export default function HomePage() {
  const status = useOpenStatus();

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <a className="skip-link" href="#contenido">
          Saltar al contenido
        </a>
        <ScrollProgress />
        <div className="grain" aria-hidden="true" />
        <div className="status-bar-scrim" aria-hidden="true" />
        <Header />

        <main id="contenido">
          <Hero status={status} />

          <Marquee items={marqueeItems} />

          <section
            id="situacion"
            className="section"
            aria-labelledby="picker-title"
          >
            <div className="wrap">
              <div className="section-head">
                <SplitText id="picker-title" text="¿Qué le pasó a tu llave?" />
                <Reveal delay={0.15}>
                  <p>
                    Elige lo más parecido a tu caso y te decimos qué hacemos y
                    qué datos tener a la mano cuando llames.
                  </p>
                </Reveal>
              </div>
              <Reveal delay={0.1}>
                <SituationPicker />
              </Reveal>
            </div>
          </section>

          <section
            id="servicios"
            className="section"
            aria-labelledby="servicios-title"
          >
            <div className="wrap">
              <div className="section-head">
                <SplitText
                  id="servicios-title"
                  text="Servicios para tu vehículo"
                />
                <Reveal delay={0.15}>
                  <p>{business.description}</p>
                </Reveal>
              </div>
              <div className="bento">
                <Reveal className="bento-photo">
                  <Spotlight className="bento-card bento-card-photo">
                    <Image
                      src={business.images.service}
                      alt={business.images.serviceAlt}
                      fill
                      sizes="(max-width: 900px) 100vw, 40vw"
                    />
                    <div className="bento-photo-caption">
                      <span>
                        La compatibilidad depende de marca, modelo y año.
                      </span>
                      <a href={phoneHref(business.phone)}>
                        Confírmala por teléfono{" "}
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </a>
                    </div>
                  </Spotlight>
                </Reveal>
                {serviceGroups.map((group, index) => (
                  <Reveal
                    key={group.title}
                    delay={0.08 * (index + 1)}
                    className={`bento-g${index}`}
                  >
                    <Spotlight className="bento-card glass">
                      <div className="service-group-head">
                        <span className="service-icon">
                          <group.icon size={22} aria-hidden="true" />
                        </span>
                        <div>
                          <h3>{group.title}</h3>
                          <p>{group.text}</p>
                        </div>
                      </div>
                      <ul className="tick-list">
                        {group.items.map((item) => (
                          <li key={item}>
                            <Check size={16} aria-hidden="true" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </Spotlight>
                  </Reveal>
                ))}
              </div>

              <div className="works">
                <Reveal>
                  <h3 className="works-title">Lo que más nos piden</h3>
                </Reveal>
                <ul className="works-list">
                  {completedWorks.map((work, index) => {
                    const Icon = workIcons[index % workIcons.length];
                    return (
                      <motion.li
                        key={work.title}
                        className="work glass"
                        initial={{ opacity: 0, y: 30, scale: 0.97 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                        transition={{
                          duration: 0.7,
                          delay: (index % 3) * 0.08,
                          ease: EASE,
                        }}
                        whileHover={{ y: -4 }}
                      >
                        <span className="work-icon">
                          <Icon size={20} aria-hidden="true" />
                        </span>
                        <div>
                          <strong>{work.title}</strong>
                          <span>{work.description}</span>
                        </div>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </section>

          <section
            id="historia"
            className="section section-history"
            aria-labelledby="historia-title"
          >
            <BigYear />
            <div className="wrap history-grid">
              <div className="history-intro">
                <SplitText id="historia-title" text={historySection.title} />
                <Reveal delay={0.15}>
                  <p className="history-lead">{historySection.lead}</p>
                </Reveal>
                <Reveal delay={0.25}>
                  <figure className="founder">
                    <div className="founder-photo">
                      <Image
                        src={historySection.founder.image}
                        alt={historySection.founder.imageAlt}
                        fill
                        sizes="140px"
                      />
                    </div>
                    <figcaption>
                      <strong>{historySection.founder.name}</strong>
                      <span>{historySection.founder.role}</span>
                    </figcaption>
                  </figure>
                </Reveal>
              </div>
              <div>
                <Timeline />
                <Reveal>
                  <p className="history-continuity">
                    {historySection.continuity}
                  </p>
                </Reveal>
              </div>
            </div>
          </section>

          <section className="section" aria-labelledby="pasos-title">
            <div className="wrap">
              <div className="section-head">
                <SplitText id="pasos-title" text="Antes de venir" />
                <Reveal delay={0.15}>
                  <p>
                    Tres pasos para llegar a la solución correcta a la primera.
                  </p>
                </Reveal>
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
                  <motion.li
                    className="step glass"
                    key={title}
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "0px 0px -12% 0px" }}
                    transition={{
                      duration: 0.8,
                      delay: index * 0.12,
                      ease: EASE,
                    }}
                  >
                    <span className="step-number" aria-hidden="true">
                      {index + 1}
                    </span>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </motion.li>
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
                <SplitText
                  id="ubicacion-title"
                  text="Visítanos en la Francisco Villa"
                />
                <Reveal delay={0.15}>
                  <p>{business.address}</p>
                </Reveal>
              </div>
              <div className="location-grid">
                <Reveal className="location-map">
                  <ShopMap
                    shop={business.coordinates}
                    name={business.name}
                    mapsUrl={business.mapsUrl}
                  />
                </Reveal>
                <Reveal delay={0.12}>
                  <aside
                    className="location-card glass"
                    aria-label="Horario y contacto"
                  >
                    <div className="storefront">
                      <Image
                        src={business.images.storefront}
                        alt={business.images.storefrontAlt}
                        fill
                        sizes="(max-width: 900px) 100vw, 400px"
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
                          <Phone size={16} aria-hidden="true" />{" "}
                          {business.phone}
                        </a>
                        <a href={phoneHref(business.alternatePhone)}>
                          <Phone size={16} aria-hidden="true" />{" "}
                          {business.alternatePhone}
                        </a>
                      </div>
                      <a
                        className="btn btn-glass"
                        href={business.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Navigation size={17} aria-hidden="true" /> Abrir en
                        Google Maps
                      </a>
                    </div>
                  </aside>
                </Reveal>
              </div>
            </div>
          </section>

          <section
            id="preguntas"
            className="section"
            aria-labelledby="faq-title"
          >
            <div className="wrap faq-grid">
              <div className="section-head faq-head">
                <SplitText id="faq-title" text="Preguntas frecuentes" />
                <Reveal delay={0.15}>
                  <p>
                    Si tu duda no está aquí, llámanos en horario de atención.
                  </p>
                </Reveal>
              </div>
              <Faq />
            </div>
          </section>

          <section
            id="contacto"
            className="section contact"
            aria-labelledby="contacto-title"
          >
            <div className="wrap">
              <Reveal>
                <div className="contact-card">
                  <div className="contact-glow" aria-hidden="true" />
                  <div className="contact-copy">
                    <SplitText
                      id="contacto-title"
                      text="Llámanos y dinos qué carro es."
                    />
                    <p>
                      Con la marca, el modelo y el año te confirmamos si tenemos
                      la solución y cuándo puedes venir.
                    </p>
                  </div>
                  <div className="contact-phones">
                    {[business.phone, business.alternatePhone].map((phone) => (
                      <Magnetic key={phone} strength={0.18}>
                        <a href={phoneHref(phone)} className="contact-phone">
                          <Phone size={24} aria-hidden="true" />
                          <span>{phone}</span>
                        </a>
                      </Magnetic>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
          </section>
        </main>

        <footer className="site-footer">
          <div className="wrap footer-row">
            <Image
              src="/images/logo/logo-cerrajeria-ovalle.png"
              alt="Cerrajería Ovalle Automotriz Mazatlán"
              width={140}
              height={80}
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
          <a href={business.mapsUrl} target="_blank" rel="noopener noreferrer">
            <Navigation size={18} aria-hidden="true" /> Google Maps
          </a>
        </div>
      </SmoothScroll>
    </MotionConfig>
  );
}
