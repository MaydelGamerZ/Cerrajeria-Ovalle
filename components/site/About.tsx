"use client";

import { reasons } from "@/data/history";
import { services } from "@/data/services";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import Image from "next/image";
import { useRef } from "react";
import { CountUp, Reveal, SectionHead } from "./ui";

const YEARS_IN_TRADE = new Date().getFullYear() - 1968;

export default function About() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y1 = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [60, -60]);
  const y2 = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-30, 50]);

  const stats = [
    {
      value: <CountUp to={YEARS_IN_TRADE} suffix="+" duration={2.2} />,
      label: "años en el oficio (desde 1967–1968)",
    },
    {
      value: <CountUp to={1980} duration={2.4} />,
      label: "apertura formal del negocio",
    },
    {
      value: <CountUp to={services.length} />,
      label: "servicios automotrices",
    },
  ];

  return (
    <section
      id="nosotros"
      className="sec about"
      ref={ref}
      aria-labelledby="ab-title"
    >
      <div className="wrap about-grid">
        <div className="about-copy">
          <SectionHead
            id="ab-title"
            label="¿Por qué elegirnos?"
            title="Experiencia que evoluciona con la tecnología"
          />
          <dl className="stats">
            {stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.08} className="stat">
                <dt className="stat-l">{s.label}</dt>
                <dd className="stat-v">{s.value}</dd>
              </Reveal>
            ))}
          </dl>
          <ol className="reasons">
            {reasons.map((reason, i) => (
              <Reveal
                as="li"
                key={reason.title}
                delay={i * 0.06}
                className="reason"
              >
                <span className="reason-n">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3>{reason.title}</h3>
                  <p>{reason.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
        <div className="about-media" aria-hidden="false">
          <motion.figure className="about-ph about-ph-1" style={{ y: y1 }}>
            <Image
              src="/images/gallery/fb-local-muro.webp"
              alt="Muro verde de Cerrajería Ovalle Automotriz con su nombre y teléfonos"
              width={668}
              height={1186}
              sizes="(max-width: 900px) 60vw, 26vw"
            />
          </motion.figure>
          <motion.figure className="about-ph about-ph-2" style={{ y: y2 }}>
            <Image
              src="/images/gallery/fb-programacion-modulo.webp"
              alt="Programación de un módulo electrónico con equipo especializado"
              width={791}
              height={593}
              sizes="(max-width: 900px) 50vw, 20vw"
            />
            <figcaption>Herramientas para llaves electrónicas</figcaption>
          </motion.figure>
        </div>
      </div>
    </section>
  );
}
