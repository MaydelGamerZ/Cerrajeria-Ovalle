"use client";

import KeyFob from "@/components/site/KeyFob";
import {
  CountUp,
  EASE,
  Marquee,
  Reveal,
  Words,
  phoneHref,
  useMediaQuery,
  useOpenStatus,
} from "@/components/site/ui";
import { businesses } from "@/data/businesses";
import { faqs } from "@/data/faq";
import { milestones, reasons, steps } from "@/data/history";
import { heroServices, services } from "@/data/services";
import { dayNames, weeklyHours } from "@/data/situations";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  Copy,
  Cpu,
  Info,
  KeyRound,
  Layers,
  LockKeyholeOpen,
  type LucideIcon,
  MapPin,
  Menu,
  Navigation,
  Nfc,
  Phone,
  Plus,
  RadioTower,
  RefreshCw,
  Wrench,
  X,
} from "lucide-react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { type PointerEvent, useEffect, useRef, useState } from "react";

const LiveMap = dynamic(() => import("@/components/site/LiveMap"), {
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
const phones = [business.phone, business.alternatePhone];
const YEARS_IN_TRADE = new Date().getFullYear() - 1967;

const NAV = [
  ["Servicios", "servicios"],
  ["Nosotros", "nosotros"],
  ["Historia", "historia"],
  ["Ubicación", "ubicacion"],
  ["Preguntas", "preguntas"],
] as const;

const QUESTIONS = [
  "¿Perdiste las llaves de tu automóvil?",
  "¿Necesitas un duplicado?",
  "¿Programar un control?",
  "¿Reparar una llave con chip?",
];

const SERVICE_ICONS: Record<string, LucideIcon> = {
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

const SOCIAL = [
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@cerrajeriaovalle?_r=1&_t=ZS-98bhKBvHvSy",
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/share/1GHxq9U5rx/?mibextid=wwXIfr",
  },
];

const fmtHour = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  return `${h % 12 === 0 ? 12 : h % 12}:00 ${h < 12 ? "a. m." : "p. m."}`;
};

function Wordmark() {
  return (
    <span className="wm">
      <span className="wm-top">Cerrajería</span>
      <span className="wm-main">OVALLE</span>
      <span className="wm-sub">Automotriz</span>
    </span>
  );
}

/* ───────────────────────── Header ───────────────────────── */

function Header() {
  const status = useOpenStatus();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const [, id] of NAV) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("lock", open);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className={`hd ${scrolled ? "is-scrolled" : ""}`}>
        <div className="hd-in">
          <a
            href="#inicio"
            className="hd-logo"
            aria-label="Cerrajería Ovalle Automotriz, inicio"
          >
            <Wordmark />
          </a>
          <nav className="hd-nav" aria-label="Principal">
            {NAV.map(([label, id]) => (
              <a
                key={id}
                href={`#${id}`}
                className={active === id ? "is-active" : undefined}
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="hd-actions">
            {status && (
              <span className={`pill ${status.open ? "is-open" : "is-closed"}`}>
                <span className="pill-dot" />
                {status.open ? "Abierto" : "Cerrado"}
              </span>
            )}
            <a
              href={phoneHref(business.phone)}
              className="btn btn-red btn-sm hd-call"
            >
              <Phone size={16} aria-hidden="true" />
              {business.phone}
            </a>
            <button
              type="button"
              className="hd-burger"
              aria-expanded={open}
              aria-controls="menu"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu"
            className="menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <nav aria-label="Menú móvil">
              {NAV.map(([label, id], index) => (
                <motion.a
                  key={id}
                  href={`#${id}`}
                  onClick={() => setOpen(false)}
                  initial={{ x: -30, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{
                    delay: 0.08 + index * 0.06,
                    duration: 0.5,
                    ease: EASE,
                  }}
                >
                  {label}
                  <ArrowRight size={22} aria-hidden="true" />
                </motion.a>
              ))}
            </nav>
            <div className="menu-phones">
              {phones.map((phone) => (
                <a key={phone} href={phoneHref(phone)} className="btn btn-red">
                  <Phone size={18} aria-hidden="true" /> {phone}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ───────────────────────── Hero ───────────────────────── */

function RotatingQuestion() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % QUESTIONS.length),
      2800,
    );
    return () => window.clearInterval(id);
  }, []);
  return (
    <p className="hero-q">
      <AnimatePresence mode="wait">
        <motion.span
          key={index}
          initial={{ y: 18, opacity: 0, filter: "blur(6px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: -18, opacity: 0, filter: "blur(6px)" }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          {QUESTIONS[index]}
        </motion.span>
      </AnimatePresence>
    </p>
  );
}

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const wide = useMediaQuery("(min-width: 960px)");
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, wide ? 0 : 1]);
  const lift = useTransform(scrollYProgress, [0, 1], [0, wide ? -80 : 0]);

  // Red spotlight that follows the pointer.
  const mx = useMotionValue(50);
  const my = useMotionValue(40);
  const glow = useMotionTemplate`radial-gradient(600px circle at ${mx}% ${my}%, rgba(225, 6, 0, 0.22), transparent 60%)`;
  const onMove = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 100);
    my.set(((e.clientY - r.top) / r.height) * 100);
  };

  return (
    <section id="inicio" className="hero" ref={ref} onPointerMove={onMove}>
      <motion.div
        className="hero-glow"
        style={{ background: glow }}
        aria-hidden="true"
      />
      <div className="hero-lines" aria-hidden="true" />
      <motion.div className="wrap hero-in" style={{ opacity: fade, y: lift }}>
        <div className="hero-copy">
          <motion.p
            className="tag"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <span className="tag-dot" />
            Mazatlán, Sinaloa · Desde 1980
          </motion.p>
          <h1 className="hero-title">
            {["Cerrajería", "automotriz"].map((word, i) => (
              <span className="w-mask" key={word}>
                <motion.span
                  className={`w-word ${i === 1 ? "chrome" : ""}`}
                  initial={{ y: "105%" }}
                  animate={{ y: "0%" }}
                  transition={{
                    duration: 1,
                    delay: 0.1 + i * 0.12,
                    ease: EASE,
                  }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
            <span className="w-mask">
              <motion.span
                className="w-word hero-red"
                initial={{ y: "105%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 1, delay: 0.34, ease: EASE }}
              >
                en Mazatlán.
              </motion.span>
            </span>
          </h1>
          <RotatingQuestion />
          <motion.p
            className="hero-lead"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
          >
            Tradición, experiencia y tecnología al servicio de tu vehículo. En
            Cerrajería Ovalle Automotriz ofrecemos soluciones para los sistemas
            de llaves y acceso de tu automóvil.
          </motion.p>
          <motion.div
            className="hero-cta"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.62, ease: EASE }}
          >
            <a href={phoneHref(business.phone)} className="btn btn-red">
              <Phone size={18} aria-hidden="true" />
              Llamar ahora
            </a>
            <a href="#servicios" className="btn btn-ghost">
              Ver servicios
              <ArrowRight size={18} aria-hidden="true" />
            </a>
          </motion.div>
          <motion.div
            className="hero-phones"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.85 }}
          >
            {phones.map((phone) => (
              <a key={phone} href={phoneHref(phone)}>
                {phone}
              </a>
            ))}
          </motion.div>
        </div>

        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.8, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.3, delay: 0.15, ease: EASE }}
        >
          <KeyFob />
        </motion.div>
      </motion.div>

      <div className="hero-strip">
        <Marquee items={heroServices} />
      </div>
    </section>
  );
}

/* ───────────────────────── Stats ───────────────────────── */

function Stats() {
  const items = [
    {
      value: <CountUp to={50} suffix="+" />,
      label: "años de trayectoria en el oficio",
    },
    {
      value: <CountUp to={1980} duration={2.4} />,
      label: "apertura formal en Mazatlán",
    },
    {
      value: <CountUp to={services.length} />,
      label: "servicios especializados",
    },
    { value: <CountUp to={2} />, label: "líneas telefónicas" },
  ];
  return (
    <section className="stats" aria-label="Datos de la cerrajería">
      <div className="wrap stats-in">
        {items.map((item, i) => (
          <Reveal key={item.label} delay={i * 0.08} className="stat">
            <span className="stat-v">{item.value}</span>
            <span className="stat-l">{item.label}</span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── Services ───────────────────────── */

function ServiceCard({ index, onOpen }: { index: number; onOpen: () => void }) {
  const service = services[index];
  const Icon = SERVICE_ICONS[service.id] ?? KeyRound;
  const mx = useMotionValue(50);
  const my = useMotionValue(50);
  const bg = useMotionTemplate`radial-gradient(320px circle at ${mx}% ${my}%, rgba(225, 6, 0, 0.18), transparent 70%)`;
  return (
    <Reveal delay={(index % 3) * 0.07} className={`card card-${index}`}>
      <button
        type="button"
        className="card-btn"
        onClick={onOpen}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          mx.set(((e.clientX - r.left) / r.width) * 100);
          my.set(((e.clientY - r.top) / r.height) * 100);
        }}
      >
        <motion.span
          className="card-glow"
          style={{ background: bg }}
          aria-hidden="true"
        />
        <span className="card-top">
          <span className="card-ic">
            <Icon size={24} aria-hidden="true" />
          </span>
          <span className="card-n">{String(index + 1).padStart(2, "0")}</span>
        </span>
        <span className="card-t">{service.title}</span>
        <span className="card-d">{service.tagline}</span>
        <span className="card-more">
          Ver detalles <ArrowUpRight size={16} aria-hidden="true" />
        </span>
      </button>
    </Reveal>
  );
}

function ServiceDrawer({
  index,
  onClose,
}: { index: number; onClose: () => void }) {
  const service = services[index];
  const Icon = SERVICE_ICONS[service.id] ?? KeyRound;
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    document.documentElement.classList.add("lock");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.classList.remove("lock");
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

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
            <Icon size={24} aria-hidden="true" />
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
        <div className="drawer-cta">
          {phones.map((phone) => (
            <a key={phone} href={phoneHref(phone)} className="btn btn-red">
              <Phone size={16} aria-hidden="true" />
              {phone}
            </a>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

function Services() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id="servicios" className="sec" aria-labelledby="sv-title">
      <div className="wrap">
        <div className="head">
          <Reveal>
            <p className="label">Nuestros servicios</p>
          </Reveal>
          <Words
            id="sv-title"
            className="h2"
            text="Soluciones especializadas en cerrajería automotriz"
          />
          <Reveal delay={0.1}>
            <p className="lead">
              Te ayudamos a recuperar el acceso a tu vehículo, obtener una nueva
              llave o solucionar problemas con tus controles y sistemas de
              acceso. Toca un servicio para ver los detalles.
            </p>
          </Reveal>
        </div>
        <div className="cards">
          {services.map((service, index) => (
            <ServiceCard
              key={service.id}
              index={index}
              onOpen={() => setOpen(index)}
            />
          ))}
        </div>
      </div>
      <AnimatePresence>
        {open !== null && (
          <ServiceDrawer index={open} onClose={() => setOpen(null)} />
        )}
      </AnimatePresence>
    </section>
  );
}

/* ───────────────────────── About / why ───────────────────────── */

function About() {
  return (
    <section id="nosotros" className="sec about" aria-labelledby="ab-title">
      <div className="wrap">
        <div className="about-top">
          <div>
            <Reveal>
              <p className="label">¿Por qué elegirnos?</p>
            </Reveal>
            <Words
              id="ab-title"
              className="h2"
              text="Experiencia que evoluciona con la tecnología"
            />
          </div>
          <Reveal delay={0.1} className="about-big">
            <span className="about-n">
              <CountUp to={YEARS_IN_TRADE} duration={2.2} />
            </span>
            <span className="about-l">
              años desde que comenzó el oficio, en 1967–1968
            </span>
          </Reveal>
        </div>
        <div className="reasons">
          {reasons.map((reason, i) => (
            <Reveal key={reason.title} delay={i * 0.07} className="reason">
              <span className="reason-n">{String(i + 1).padStart(2, "0")}</span>
              <h3>{reason.title}</h3>
              <p>{reason.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── History ───────────────────────── */

function History() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 70%", "end 60%"],
  });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });

  return (
    <section id="historia" className="sec hist" aria-labelledby="hist-title">
      <div className="wrap">
        <div className="head head-center">
          <Reveal>
            <p className="label">Nuestra historia</p>
          </Reveal>
          <Words
            id="hist-title"
            className="h2"
            text="Una historia de esfuerzo, dedicación y evolución"
          />
        </div>
        <ol className="tl" ref={ref}>
          <span className="tl-rail" aria-hidden="true">
            <motion.span style={{ scaleY: fill }} />
          </span>
          {milestones.map((m, i) => (
            <li
              key={m.title}
              className={`tl-item ${i % 2 ? "is-right" : "is-left"}`}
            >
              <motion.span
                className="tl-dot"
                aria-hidden="true"
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, margin: "0px 0px -30% 0px" }}
                transition={{ type: "spring", stiffness: 300, damping: 18 }}
              />
              <motion.div
                className="tl-card"
                initial={{ opacity: 0, x: i % 2 ? 40 : -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "0px 0px -15% 0px" }}
                transition={{ duration: 0.8, ease: EASE }}
              >
                <span className="tl-period">{m.period}</span>
                <h3>{m.title}</h3>
                <p>{m.text}</p>
              </motion.div>
            </li>
          ))}
        </ol>
        <Reveal className="quote">
          <p>
            “Nuestra historia comenzó con una llave. Hoy seguimos trabajando
            para que cada vehículo encuentre su solución.”
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────── Steps ───────────────────────── */

function Steps() {
  return (
    <section className="sec steps" aria-labelledby="steps-title">
      <div className="wrap">
        <div className="head">
          <Reveal>
            <p className="label">¿Perdiste las llaves de tu automóvil?</p>
          </Reveal>
          <Words
            id="steps-title"
            className="h2"
            text="Te ayudamos a encontrar una solución"
          />
          <Reveal delay={0.1}>
            <p className="lead">
              Si perdiste tus llaves, se dañó tu control o necesitas un
              duplicado, comunícate con nosotros y proporciona la información de
              tu vehículo.
            </p>
          </Reveal>
        </div>
        <ol className="steps-row">
          <motion.span
            className="steps-line"
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: "0px 0px -20% 0px" }}
            transition={{ duration: 1.6, ease: EASE }}
          />
          {steps.map((step, i) => (
            <Reveal
              as="li"
              key={step.title}
              delay={0.2 + i * 0.15}
              className="stp"
            >
              <span className="stp-n">{i + 1}</span>
              <p className="stp-k">Paso {i + 1}</p>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────────────────── Location ───────────────────────── */

function Location() {
  const status = useOpenStatus();
  const today = status?.weekday;
  const order = [1, 2, 3, 4, 5, 6, 0];

  return (
    <section id="ubicacion" className="sec loc" aria-labelledby="loc-title">
      <div className="wrap">
        <div className="head">
          <Reveal>
            <p className="label">Ubicación y contacto</p>
          </Reveal>
          <Words
            id="loc-title"
            className="h2"
            text="Visítanos en Mazatlán, Sinaloa"
          />
        </div>
      </div>
      <div className="loc-stage">
        <Reveal y={30} className="loc-map">
          <LiveMap
            shop={business.coordinates}
            name="Cerrajería Ovalle Automotriz"
            address={business.address}
            directionsUrl={business.directionsUrl}
          />
        </Reveal>
        <div className="wrap loc-overlay">
          <Reveal className="loc-panel" y={40}>
            <div className="loc-row">
              <MapPin size={20} aria-hidden="true" />
              <div>
                <h3>Cerrajería Ovalle Automotriz</h3>
                <p>
                  Av. Francisco Solís 07, Francisco Villa, 82127 Mazatlán, Sin.
                </p>
              </div>
            </div>
            <div className="loc-row">
              <Phone size={20} aria-hidden="true" />
              <div className="loc-phones">
                {phones.map((phone) => (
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
            <div className="loc-btns">
              <a
                href={business.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-red btn-sm"
              >
                <Navigation size={16} aria-hidden="true" />
                Cómo llegar
              </a>
              <a
                href={business.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost btn-sm"
              >
                Ver en Google Maps
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
            <p className="loc-small">
              Se recomienda confirmar el horario y la disponibilidad del
              servicio antes de acudir.
            </p>
          </Reveal>
        </div>
      </div>
      <div className="wrap">
        <Reveal className="facade">
          <Image
            src={business.images.storefront}
            alt={business.images.storefrontAlt}
            width={450}
            height={600}
            sizes="(max-width: 760px) 40vw, 220px"
          />
          <div>
            <p className="label">Así nos encuentras</p>
            <p className="facade-t">
              Busca la fachada blanca con verde y el letrero de Cerrajería
              Ovalle sobre la Av. Francisco Solís.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────── FAQ ───────────────────────── */

function Faq() {
  const [open, setOpen] = useState<number>(0);
  return (
    <section id="preguntas" className="sec faq" aria-labelledby="faq-title">
      <div className="wrap faq-in">
        <div className="head head-center">
          <Reveal>
            <p className="label">Preguntas frecuentes</p>
          </Reveal>
          <Words id="faq-title" className="h2" text="Resolvemos tus dudas" />
        </div>
        <div className="faq-list">
          {faqs.map((faq, i) => {
            const isOpen = open === i;
            return (
              <Reveal
                key={faq.question}
                delay={i * 0.03}
                className={`faq-item ${isOpen ? "is-open" : ""}`}
              >
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-${i}`}
                    id={`faq-q-${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    <span className="faq-n">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="faq-q">{faq.question}</span>
                    <motion.span
                      className="faq-ic"
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.35, ease: EASE }}
                    >
                      <Plus size={18} aria-hidden="true" />
                    </motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.section
                      id={`faq-${i}`}
                      aria-labelledby={`faq-q-${i}`}
                      className="faq-a"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: EASE }}
                    >
                      <p>{faq.answer}</p>
                    </motion.section>
                  )}
                </AnimatePresence>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Closing + footer ───────────────────────── */

function Closing() {
  return (
    <section id="contacto" className="close" aria-labelledby="close-title">
      <div className="close-bg" aria-hidden="true" />
      <div className="wrap close-in">
        <Reveal>
          <p className="label label-light">
            Especialistas en llaves y controles automotrices en Mazatlán
          </p>
        </Reveal>
        <Words
          id="close-title"
          className="close-title"
          text="Tu vehículo necesita una solución, nosotros podemos ayudarte"
        />
        <Reveal delay={0.1}>
          <p className="close-lead">
            Ya sea que necesites un duplicado, hayas perdido tus llaves, tengas
            problemas con un control o requieras programación de una llave con
            chip, comunícate con nosotros.
          </p>
        </Reveal>
        <div className="close-phones">
          {phones.map((phone, i) => (
            <Reveal key={phone} delay={0.15 + i * 0.08}>
              <a href={phoneHref(phone)} className="close-phone">
                <Phone aria-hidden="true" />
                <span>{phone}</span>
              </a>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.3}>
          <p className="close-motto">
            Tradición que evoluciona, experiencia que permanece.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="ft">
      <div className="wrap ft-in">
        <div className="ft-brand">
          <Wordmark />
          <p>Llámanos y consulta el servicio que necesita tu vehículo.</p>
        </div>
        <div className="ft-col">
          <p className="ft-h">Visítanos</p>
          <p>
            Av. Francisco Solís 07, Francisco Villa
            <br />
            82127 Mazatlán, Sinaloa
          </p>
        </div>
        <div className="ft-col">
          <p className="ft-h">Llámanos</p>
          {phones.map((phone) => (
            <a key={phone} href={phoneHref(phone)}>
              {phone}
            </a>
          ))}
        </div>
        <div className="ft-col">
          <p className="ft-h">Síguenos</p>
          {SOCIAL.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {s.label}
            </a>
          ))}
        </div>
      </div>
      <div className="wrap ft-bottom">
        <span>© {new Date().getFullYear()} Cerrajería Ovalle Automotriz</span>
        <span>Mapa: © OpenStreetMap · OpenFreeMap</span>
      </div>
    </footer>
  );
}

function MobileBar() {
  return (
    <div className="mbar">
      <a href={phoneHref(business.phone)} className="btn btn-red">
        <Phone size={18} aria-hidden="true" />
        Llamar
      </a>
      <a
        href={business.directionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-ghost"
      >
        <Navigation size={18} aria-hidden="true" />
        Cómo llegar
      </a>
    </div>
  );
}

function ScrollBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });
  return (
    <motion.div className="progress" style={{ scaleX }} aria-hidden="true" />
  );
}

export default function Site() {
  return (
    <MotionConfig reducedMotion="user">
      <a href="#contenido" className="skip">
        Saltar al contenido
      </a>
      <ScrollBar />
      <Header />
      <main id="contenido">
        <Hero />
        <Stats />
        <Services />
        <About />
        <History />
        <Steps />
        <Location />
        <Faq />
        <Closing />
      </main>
      <Footer />
      <MobileBar />
    </MotionConfig>
  );
}
