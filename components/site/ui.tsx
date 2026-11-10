"use client";

import { type OpenStatus, getOpenStatus } from "@/lib/openStatus";
import { motion } from "motion/react";
import Image from "next/image";
import { type ReactNode, useEffect, useState } from "react";

export { phoneHref } from "@/lib/contact";

export const EASE = [0.16, 1, 0.3, 1] as const;

export function useOpenStatus() {
  const [status, setStatus] = useState<OpenStatus | null>(null);
  useEffect(() => {
    const update = () => setStatus(getOpenStatus());
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);
  return status;
}

/**
 * Aparición discreta al entrar en pantalla: sólo opacidad y un desplazamiento
 * corto. El contenido siempre existe en el DOM y nunca queda oculto si el
 * visitante llega por un enlace interno (margen amplio en el viewport).
 */
export function Reveal({
  children,
  delay = 0,
  y = 14,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li" | "p" | "span";
}) {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px 8% 0px" }}
      transition={{ duration: 0.55, delay, ease: EASE }}
    >
      {children}
    </Tag>
  );
}

/** Título de sección con lead opcional. Sin etiquetas decorativas. */
export function SectionHead({
  id,
  title,
  lead,
}: {
  id: string;
  title: string;
  lead?: ReactNode;
}) {
  return (
    <div className="head">
      <Reveal>
        <h2 id={id} className="h2">
          {title}
        </h2>
        {lead && <p className="lead">{lead}</p>}
      </Reveal>
    </div>
  );
}

/** Franja de texto en bucle horizontal (usada por el Hero original). */
export function Marquee({
  items,
  reverse = false,
  className,
}: {
  items: string[];
  reverse?: boolean;
  className?: string;
}) {
  const row = [...items, ...items];
  return (
    <div className={`marquee ${className ?? ""}`} aria-hidden="true">
      <div className={`marquee-track ${reverse ? "is-reverse" : ""}`}>
        {row.map((item, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: the row is duplicated on purpose for the loop.
          <span className="marquee-item" key={`${item}-${index}`}>
            {item}
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path
                d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"
                fill="currentColor"
              />
            </svg>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Logotipo original de Cerrajería Ovalle Automotriz (nunca se redibuja). */
export function Logo({
  className,
  priority = false,
  sizes = "120px",
}: {
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <Image
      src="/images/logo/logo-cerrajeria-ovalle.png"
      alt="Cerrajería Ovalle Automotriz"
      width={1010}
      height={577}
      priority={priority}
      sizes={sizes}
      className={`logo ${className ?? ""}`}
    />
  );
}
