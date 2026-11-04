"use client";

import { milestones } from "@/data/history";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";
import { EASE, Reveal, SectionHead } from "./ui";

/** Real photos only for the present-day milestones (no invented archive). */
const MILESTONE_PHOTOS: Record<
  number,
  { src: string; alt: string; w: number; h: number }
> = {
  3: {
    src: "/images/gallery/fb-modulo-electronico.webp",
    alt: "Módulo electrónico automotriz abierto en el banco de trabajo",
    w: 668,
    h: 890,
  },
  4: {
    src: "/images/gallery/fb-local-acceso.webp",
    alt: "Local actual de Cerrajería Ovalle Automotriz en Av. Francisco Solís",
    w: 1187,
    h: 890,
  },
};

export default function History() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 75%", "end 55%"],
  });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  const year = useTransform(
    scrollYProgress,
    [0, 0.45, 1],
    [1967, 1980, new Date().getFullYear()],
  );
  const yearText = useTransform(year, (v) => String(Math.round(v)));

  return (
    <section id="historia" className="sec hist" aria-labelledby="hist-title">
      <div className="wrap hist-wrap">
        <div className="hist-side">
          <div className="hist-year" aria-hidden="true">
            <motion.span>{yearText}</motion.span>
          </div>
          <SectionHead
            id="hist-title"
            label="Nuestra historia"
            title="Una historia de esfuerzo, dedicación y evolución"
            lead="Los años en el oficio comienzan en 1967–1968; el negocio abrió formalmente el 3 de enero de 1980."
          />
        </div>
        <ol className="tl" ref={ref}>
          <span className="tl-rail" aria-hidden="true">
            <motion.span style={{ scaleY: fill }} />
          </span>
          {milestones.map((m, i) => {
            const photo = MILESTONE_PHOTOS[i];
            return (
              <li key={m.title} className="tl-item">
                <motion.span
                  className="tl-dot"
                  aria-hidden="true"
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true, margin: "0px 0px -35% 0px" }}
                  transition={{ type: "spring", stiffness: 300, damping: 18 }}
                />
                <motion.div
                  className="tl-card"
                  initial={{ opacity: 0, x: 40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "0px 0px -18% 0px" }}
                  transition={{ duration: 0.8, ease: EASE }}
                >
                  <span className="tl-period">{m.period}</span>
                  <h3>{m.title}</h3>
                  <p>{m.text}</p>
                  {photo && (
                    <motion.div
                      className="tl-photo"
                      initial={{ clipPath: "inset(0 100% 0 0 round 16px)" }}
                      whileInView={{ clipPath: "inset(0 0% 0 0 round 16px)" }}
                      viewport={{ once: true, margin: "0px 0px -20% 0px" }}
                      transition={{ duration: 1.1, delay: 0.2, ease: EASE }}
                    >
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        width={photo.w}
                        height={photo.h}
                        sizes="(max-width: 900px) 90vw, 420px"
                      />
                    </motion.div>
                  )}
                </motion.div>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="wrap">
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
