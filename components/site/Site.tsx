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
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock3,
  Info,
  MapPin,
  Menu,
  Navigation,
  Phone,
  Plus,
  X,
} from "lucide-react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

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
  ["Por qué nosotros", "porque"],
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

const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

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
    document.documentElement.classList.toggle("menu-open", open);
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
            <Image
              src="/images/logo/logo-cerrajeria-ovalle.png"
              alt=""
              width={1010}
              height={577}
              priority
              sizes="96px"
            />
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
              className="btn btn-ink btn-sm hd-call"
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
            initial={{ clipPath: "circle(0% at 100% 0%)" }}
            animate={{ clipPath: "circle(150% at 100% 0%)" }}
            exit={{ clipPath: "circle(0% at 100% 0%)" }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <nav aria-label="Menú móvil">
              {NAV.map(([label, id], index) => (
                <motion.a
                  key={id}
                  href={`#${id}`}
                  onClick={() => setOpen(false)}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    delay: 0.15 + index * 0.06,
                    duration: 0.6,
                    ease: EASE,
                  }}
                >
                  <span className="menu-n">0{index + 1}</span>
                  {label}
                </motion.a>
              ))}
            </nav>
            <div className="menu-phones">
              {phones.map((phone) => (
                <a key={phone} href={phoneHref(phone)}>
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
    <p className="hero-q" aria-live="off">
      <span className="hero-q-in">
        <AnimatePresence mode="wait">
          <motion.span
            key={index}
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            exit={{ y: "-100%", opacity: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            {QUESTIONS[index]}
          </motion.span>
        </AnimatePresence>
      </span>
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
  const fobY = useTransform(scrollYProgress, [0, 1], [0, wide ? 140 : 0]);
  const fobRotate = useTransform(scrollYProgress, [0, 1], [0, wide ? 18 : 0]);
  const bigY = useTransform(scrollYProgress, [0, 1], [0, -120]);

  return (
    <section id="inicio" className="hero" ref={ref}>
      <div className="hero-grid" aria-hidden="true" />
      <motion.span className="hero-year" style={{ y: bigY }} aria-hidden="true">
        1980
      </motion.span>
      <div className="wrap hero-in">
        <div className="hero-copy">
          <motion.p
            className="eyebrow"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <span className="eyebrow-dot" />
            Tradición, experiencia y tecnología al servicio de tu vehículo
          </motion.p>

          <h1 className="hero-title">
            {["Cerrajería", "automotriz"].map((word, i) => (
              <span className="w-mask" key={word}>
                <motion.span
                  className="w-word"
                  initial={{ y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1, delay: 0.1 + i * 0.1, ease: EASE }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
            <span className="w-mask">
              <motion.span
                className="w-word hero-hl"
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 1, delay: 0.3, ease: EASE }}
              >
                en Mazatlán
              </motion.span>
            </span>
          </h1>

          <RotatingQuestion />

          <motion.p
            className="hero-lead"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
          >
            En <strong>Cerrajería Ovalle Automotriz</strong> ofrecemos
            soluciones para los sistemas de llaves y acceso de tu vehículo. Una
            trayectoria en el oficio que comenzó hace más de 50 años, con
            herramientas y tecnología para los vehículos actuales.
          </motion.p>

          <motion.div
            className="hero-cta"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.62, ease: EASE }}
          >
            <a href={phoneHref(business.phone)} className="btn btn-ink">
              <Phone size={18} aria-hidden="true" />
              Llamar al {business.phone}
            </a>
            <a href="#servicios" className="btn btn-line">
              Ver servicios
              <ArrowDown size={18} aria-hidden="true" />
            </a>
          </motion.div>
          <motion.p
            className="hero-alt"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            También al{" "}
            <a href={phoneHref(business.alternatePhone)}>
              {business.alternatePhone}
            </a>{" "}
            · Consulta la disponibilidad para tu vehículo.
          </motion.p>
        </div>

        <motion.div
          className="hero-visual"
          style={{ y: fobY, rotate: fobRotate }}
          initial={{ opacity: 0, scale: 0.85, rotate: -8 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1.2, delay: 0.2, ease: EASE }}
        >
          <KeyFob />
        </motion.div>
      </div>

      <div className="wrap">
        <ul className="hero-list">
          {heroServices.map((service, i) => (
            <motion.li
              key={service}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.75 + i * 0.05, duration: 0.6, ease: EASE }}
            >
              <Check size={15} aria-hidden="true" />
              {service}
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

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
    { value: <CountUp to={2} />, label: "líneas para atenderte" },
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

function Bands() {
  return (
    <div className="bands" aria-hidden="true">
      <Marquee
        className="band band-mint"
        items={services.map((s) => s.short)}
      />
      <Marquee
        className="band band-ink"
        reverse
        items={[
          "Mazatlán, Sinaloa",
          "Desde 1980",
          "Llaves con chip",
          "Controles",
          "Llaves de presencia",
          "Aperturas",
        ]}
      />
    </div>
  );
}

/* ───────────────────────── Services ───────────────────────── */

function ServiceDetail({ index }: { index: number }) {
  const service = services[index];
  return (
    <div className="sv-detail">
      <span className="sv-num" aria-hidden="true">
        {String(index + 1).padStart(2, "0")}
      </span>
      <h3>{service.title}</h3>
      <p className="sv-tag">{service.tagline}</p>
      {service.body.map((paragraph) => (
        <p key={paragraph} className="sv-body">
          {paragraph}
        </p>
      ))}
      {service.items && (
        <>
          <p className="sv-lt">{service.listTitle}</p>
          <ul className="sv-items">
            {service.items.map((item, i) => (
              <motion.li
                key={item}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  delay: 0.12 + i * 0.05,
                  duration: 0.45,
                  ease: EASE,
                }}
              >
                <span className="sv-check">
                  <Check size={14} aria-hidden="true" />
                </span>
                {item}
              </motion.li>
            ))}
          </ul>
        </>
      )}
      {service.note && (
        <p className="sv-note">
          <Info size={16} aria-hidden="true" />
          {service.note}
        </p>
      )}
      <a href={phoneHref(business.phone)} className="btn btn-ink btn-sm">
        <Phone size={16} aria-hidden="true" />
        Consultar este servicio
      </a>
    </div>
  );
}

function Services() {
  const [active, setActive] = useState(0);
  const desktop = useMediaQuery("(min-width: 960px)");

  return (
    <section id="servicios" className="sec sv" aria-labelledby="sv-title">
      <div className="wrap">
        <div className="sec-head">
          <Reveal>
            <p className="kicker">
              <span>01</span> Nuestros servicios
            </p>
          </Reveal>
          <Words
            id="sv-title"
            className="h2"
            text="Soluciones especializadas en cerrajería automotriz"
          />
          <Reveal delay={0.15}>
            <p className="sec-lead">
              Te ayudamos a recuperar el acceso a tu vehículo, obtener una nueva
              llave o solucionar problemas con tus controles y sistemas de
              acceso.
            </p>
          </Reveal>
        </div>

        <div className="sv-grid">
          <ul className="sv-list">
            {services.map((service, index) => {
              const isActive = active === index;
              return (
                <li
                  key={service.id}
                  className={isActive ? "is-active" : undefined}
                >
                  <button
                    type="button"
                    className="sv-btn"
                    aria-expanded={isActive}
                    onClick={() =>
                      setActive((current) =>
                        !desktop && current === index ? -1 : index,
                      )
                    }
                    onMouseEnter={() => desktop && setActive(index)}
                  >
                    <span className="sv-btn-n">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="sv-btn-t">{service.title}</span>
                    <span className="sv-btn-i" aria-hidden="true">
                      <ArrowRight size={20} />
                    </span>
                    {isActive && (
                      <motion.span
                        layoutId="sv-fill"
                        className="sv-fill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 36,
                        }}
                      />
                    )}
                  </button>
                  {!desktop && (
                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          className="sv-acc"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.5, ease: EASE }}
                        >
                          <ServiceDetail index={index} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  )}
                </li>
              );
            })}
          </ul>

          {desktop && active >= 0 && (
            <div className="sv-panel">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
                  transition={{ duration: 0.45, ease: EASE }}
                >
                  <ServiceDetail index={active} />
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Why us ───────────────────────── */

function Why() {
  return (
    <section id="porque" className="sec why" aria-labelledby="why-title">
      <div className="wrap why-in">
        <div className="why-side">
          <Reveal>
            <p className="kicker kicker-light">
              <span>02</span> ¿Por qué elegirnos?
            </p>
          </Reveal>
          <Words
            id="why-title"
            className="h2"
            text="Experiencia que evoluciona con la tecnología"
          />
          <Reveal delay={0.1} className="why-big">
            <span className="why-big-n">
              <CountUp to={YEARS_IN_TRADE} suffix="" duration={2.2} />
            </span>
            <span className="why-big-l">
              años desde que comenzó el oficio, en 1967–1968
            </span>
          </Reveal>
        </div>
        <ol className="why-list">
          {reasons.map((reason, i) => (
            <Reveal
              as="li"
              key={reason.title}
              delay={i * 0.06}
              className="why-row"
            >
              <span className="why-n">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3>{reason.title}</h3>
                <p>{reason.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────────────────── History ───────────────────────── */

function History() {
  const desktop = useMediaQuery("(min-width: 960px)");
  const outerRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const [distance, setDistance] = useState(0);

  useIsoLayoutEffect(() => {
    if (!desktop) return;
    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      setDistance(Math.max(0, track.scrollWidth - window.innerWidth + 64));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [desktop]);

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ["start start", "end end"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.4,
  });
  const x = useTransform(smooth, [0, 1], [0, -distance]);
  const lineScale = useTransform(smooth, [0, 1], [0.04, 1]);

  return (
    <section
      id="historia"
      ref={outerRef}
      className={`hist ${desktop ? "is-pinned" : ""}`}
      style={desktop ? { height: `calc(100vh + ${distance}px)` } : undefined}
      aria-labelledby="hist-title"
    >
      <div className="hist-sticky">
        <div className="wrap hist-head">
          <Reveal>
            <p className="kicker">
              <span>03</span> Nuestra historia
            </p>
          </Reveal>
          <Words
            id="hist-title"
            className="h2"
            text="Una historia de esfuerzo, dedicación y evolución"
          />
        </div>
        <div className="hist-rail">
          <motion.span
            className="hist-line"
            style={desktop ? { scaleX: lineScale } : undefined}
            aria-hidden="true"
          />
          <motion.ol
            ref={trackRef}
            className="hist-track"
            style={desktop ? { x } : undefined}
          >
            {milestones.map((milestone, i) => (
              <Reveal
                as="li"
                key={milestone.title}
                delay={desktop ? 0 : i * 0.05}
                className="hist-card"
              >
                <span className="hist-dot" aria-hidden="true" />
                <span className="hist-period">{milestone.period}</span>
                <h3>{milestone.title}</h3>
                <p>{milestone.text}</p>
              </Reveal>
            ))}
            <li className="hist-quote">
              <p>
                Nuestra historia comenzó con una llave. Hoy seguimos trabajando
                para que cada vehículo encuentre su solución.
              </p>
            </li>
          </motion.ol>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Steps ───────────────────────── */

function Steps() {
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 75%", "end 55%"],
  });
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });

  return (
    <section className="sec steps" aria-labelledby="steps-title">
      <div className="wrap steps-in">
        <div className="steps-side">
          <Reveal>
            <p className="kicker">
              <span>04</span> ¿Perdiste las llaves de tu automóvil?
            </p>
          </Reveal>
          <Words
            id="steps-title"
            className="h2"
            text="Te ayudamos a encontrar una solución"
          />
          <Reveal delay={0.1}>
            <p className="sec-lead">
              Si perdiste tus llaves, se dañó tu control o necesitas un
              duplicado, comunícate con nosotros y proporciona la información de
              tu vehículo.
            </p>
          </Reveal>
          <Reveal delay={0.18} className="steps-phones">
            {phones.map((phone) => (
              <a key={phone} href={phoneHref(phone)} className="btn btn-ink">
                <Phone size={18} aria-hidden="true" />
                {phone}
              </a>
            ))}
          </Reveal>
        </div>
        <ol className="steps-list" ref={listRef}>
          <span className="steps-rail" aria-hidden="true">
            <motion.span style={{ scaleY: fill }} />
          </span>
          {steps.map((step, i) => (
            <Reveal as="li" key={step.title} delay={i * 0.05} className="step">
              <span className="step-n">{i + 1}</span>
              <div>
                <p className="step-k">Paso {i + 1}</p>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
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
        <div className="sec-head sec-head-row">
          <div>
            <Reveal>
              <p className="kicker">
                <span>05</span> Ubicación y contacto
              </p>
            </Reveal>
            <Words
              id="loc-title"
              className="h2"
              text="Visítanos en Mazatlán, Sinaloa"
            />
          </div>
          <Reveal delay={0.1}>
            <p className="sec-lead">
              Explora el mapa: acércalo, gíralo, cambia a vista 2D o calcula qué
              tan lejos estás de nosotros.
            </p>
          </Reveal>
        </div>

        <Reveal y={40} className="loc-map">
          <LiveMap
            shop={business.coordinates}
            name="Cerrajería Ovalle Automotriz"
            address={business.address}
            directionsUrl={business.directionsUrl}
          />
        </Reveal>

        <div className="loc-grid">
          <Reveal className="loc-card">
            <MapPin size={22} aria-hidden="true" className="loc-ic" />
            <h3>Cerrajería Ovalle Automotriz</h3>
            <p>
              Av. Francisco Solís #07, colonia Francisco Villa, C.P. 82127,
              Mazatlán, Sinaloa, México.
            </p>
            <div className="loc-btns">
              <a
                href={business.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ink btn-sm"
              >
                <Navigation size={16} aria-hidden="true" />
                Cómo llegar
              </a>
              <a
                href={business.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-line btn-sm"
              >
                Google Maps
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.06} className="loc-card">
            <Phone size={22} aria-hidden="true" className="loc-ic" />
            <h3>Teléfonos</h3>
            <div className="loc-phones">
              {phones.map((phone) => (
                <a key={phone} href={phoneHref(phone)}>
                  {phone}
                  <ArrowUpRight size={20} aria-hidden="true" />
                </a>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.12} className="loc-card">
            <Clock3 size={22} aria-hidden="true" className="loc-ic" />
            <h3>Horarios de atención</h3>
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
            <p className="loc-small">
              Se recomienda confirmar el horario y la disponibilidad del
              servicio antes de acudir.
            </p>
          </Reveal>

          <Reveal delay={0.18} className="loc-photo">
            <Image
              src={business.images.storefront}
              alt={business.images.storefrontAlt}
              width={450}
              height={600}
              sizes="(max-width: 960px) 100vw, 25vw"
            />
            <span>Así luce nuestra fachada</span>
          </Reveal>
        </div>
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
        <div className="faq-side">
          <Reveal>
            <p className="kicker">
              <span>06</span> Preguntas frecuentes
            </p>
          </Reveal>
          <Words
            id="faq-title"
            className="h2"
            text="Lo que más nos preguntan"
          />
          <Reveal delay={0.1}>
            <p className="sec-lead">
              ¿No encuentras tu respuesta? Llámanos con la marca, modelo y año
              de tu vehículo.
            </p>
            <a href={phoneHref(business.phone)} className="btn btn-ink">
              <Phone size={18} aria-hidden="true" />
              {business.phone}
            </a>
          </Reveal>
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
                    <span>{faq.question}</span>
                    <motion.span
                      className="faq-ic"
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.35, ease: EASE }}
                    >
                      <Plus size={20} aria-hidden="true" />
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
      <svg className="close-key" viewBox="0 0 600 260" aria-hidden="true">
        <motion.path
          d="M30 130a90 90 0 1 0 180 0a90 90 0 1 0-180 0M90 130a30 30 0 1 0 60 0a30 30 0 1 0-60 0M210 130H570v30h-40v40h-40v-40h-40v28h-40v-28H210"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, margin: "0px 0px -20% 0px" }}
          transition={{ duration: 2.6, ease: "easeInOut" }}
        />
      </svg>
      <div className="wrap close-in">
        <Reveal>
          <p className="kicker kicker-light">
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
                <span>{phone}</span>
                <ArrowUpRight aria-hidden="true" />
              </a>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.3}>
          <p className="close-motto">
            Cerrajería Ovalle Automotriz. Tradición que evoluciona, experiencia
            que permanece.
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
          <Image
            src="/images/logo/logo-cerrajeria-ovalle.png"
            alt="Cerrajería Ovalle Automotriz"
            width={1010}
            height={577}
            sizes="160px"
          />
          <p>Llámanos y consulta el servicio que necesita tu vehículo.</p>
        </div>
        <div className="ft-col">
          <p className="ft-h">Visítanos</p>
          <p>
            Av. Francisco Solís #07, col. Francisco Villa
            <br />
            C.P. 82127, Mazatlán, Sinaloa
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
          {SOCIAL.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {social.label}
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
      <a href={phoneHref(business.phone)} className="btn btn-ink">
        <Phone size={18} aria-hidden="true" />
        Llamar
      </a>
      <a
        href={business.directionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-mint"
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
        <Bands />
        <Services />
        <Why />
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
