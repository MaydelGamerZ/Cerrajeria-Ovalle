"use client";

import { businesses } from "@/data/businesses";
import { heroServices } from "@/data/services";
import { DEFAULT_WA_MESSAGE, phoneHref, whatsappHref } from "@/lib/contact";
import {
  ArrowDown,
  ArrowRight,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import Image from "next/image";
import { useRef } from "react";
import { EASE, Logo, Marquee, useOpenStatus } from "./ui";

const business = businesses[0];
const TITLE = ["Cerrajería", "Automotriz", "en Mazatlán"];

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const status = useOpenStatus();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const imgY = useTransform(smooth, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const imgScale = useTransform(smooth, [0, 1], [1.08, reduce ? 1.08 : 1.22]);
  const copyY = useTransform(smooth, [0, 1], [0, reduce ? 0 : -90]);
  const copyFade = useTransform(smooth, [0, 0.75], [1, reduce ? 1 : 0]);
  const veil = useTransform(smooth, [0, 1], [0.15, 0.7]);

  return (
    <section id="inicio" className="hero" ref={ref}>
      <motion.div
        className="hero-media"
        style={{ y: imgY, scale: imgScale }}
        initial={{ opacity: 0, scale: 1.18 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.6, ease: EASE }}
      >
        <Image
          src={business.images.storefront}
          alt={business.images.storefrontAlt}
          fill
          priority
          sizes="100vw"
          className="hero-img"
        />
      </motion.div>
      <div className="hero-shade" aria-hidden="true" />
      <motion.div
        className="hero-veil"
        style={{ opacity: veil }}
        aria-hidden="true"
      />
      <div className="hero-grid" aria-hidden="true" />

      <motion.div
        className="wrap hero-in"
        style={{ y: copyY, opacity: copyFade }}
      >
        <motion.div
          className="hero-logo"
          initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1, delay: 0.2, ease: EASE }}
        >
          <Logo sizes="(max-width: 700px) 180px, 230px" priority />
          <span className="hero-logo-glow" aria-hidden="true" />
        </motion.div>
        <motion.p
          className="tag"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35, ease: EASE }}
        >
          <span className="tag-dot" />
          Mazatlán, Sinaloa · Desde 1980
        </motion.p>
        <h1 className="hero-title">
          {TITLE.map((word, i) => (
            <span className="w-mask" key={word}>
              <motion.span
                className={`w-word ${i === 1 ? "hero-accent" : ""}`}
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={{
                  duration: 1.05,
                  delay: 0.45 + i * 0.12,
                  ease: EASE,
                }}
              >
                {word}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p
          className="hero-lead"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.85, ease: EASE }}
        >
          Tradición, experiencia y tecnología para las llaves de tu automóvil.
        </motion.p>
        <motion.div
          className="hero-cta"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1, ease: EASE }}
        >
          <a
            href={whatsappHref(DEFAULT_WA_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-lg"
          >
            <MessageCircle size={19} aria-hidden="true" />
            Consultar por WhatsApp
          </a>
          <a href={phoneHref(business.phone)} className="btn btn-glass btn-lg">
            <Phone size={18} aria-hidden="true" />
            Llamar ahora
          </a>
          <a href="#servicios" className="btn btn-link">
            Explorar servicios
            <ArrowRight size={18} aria-hidden="true" />
          </a>
        </motion.div>
      </motion.div>

      <motion.aside
        className="hero-card"
        initial={{ opacity: 0, x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.9, delay: 1.2, ease: EASE }}
        aria-label="Estado y dirección"
      >
        {status && (
          <p className={`hero-status ${status.open ? "is-open" : "is-closed"}`}>
            <span className="pill-dot" />
            {status.message}
          </p>
        )}
        <p className="hero-addr">
          <MapPin size={16} aria-hidden="true" />
          Av. Francisco Solís 07, col. Francisco Villa
        </p>
      </motion.aside>

      <a href="#llave" className="hero-scroll" aria-label="Seguir bajando">
        <ArrowDown size={18} aria-hidden="true" />
      </a>

      <div className="hero-strip">
        <Marquee items={heroServices} />
      </div>
    </section>
  );
}
