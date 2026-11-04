"use client";

import { type OpenStatus, getOpenStatus } from "@/lib/openStatus";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import Image from "next/image";
import { type ReactNode, useEffect, useRef, useState } from "react";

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

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return matches;
}

/** Fades and lifts its children the first time they scroll into view. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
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
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </Tag>
  );
}

/** Heading whose words slide up from a mask one after another. */
export function Words({
  text,
  className,
  delay = 0,
  as = "h2",
  id,
}: {
  text: string;
  className?: string;
  delay?: number;
  as?: "h1" | "h2" | "h3";
  id?: string;
}) {
  const Tag = motion[as];
  const words = text.split(" ");
  return (
    <Tag
      id={id}
      className={className}
      aria-label={text}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ staggerChildren: 0.055, delayChildren: delay }}
    >
      {words.map((word, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static words can repeat; order never changes.
        <span className="w-mask" aria-hidden="true" key={`${word}-${index}`}>
          <motion.span
            className="w-word"
            variants={{
              hidden: { y: "110%", rotate: 3 },
              show: { y: "0%", rotate: 0 },
            }}
            transition={{ duration: 0.85, ease: EASE }}
          >
            {index < words.length - 1 ? `${word} ` : word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

export function CountUp({
  to,
  suffix = "",
  duration = 1.8,
}: {
  to: number;
  suffix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const value = useMotionValue(reduce ? to : 0);
  const rounded = useTransform(value, (v) => `${Math.round(v)}${suffix}`);
  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(value, to, { duration, ease: EASE });
    return () => controls.stop();
  }, [inView, reduce, to, duration, value]);
  return <motion.span ref={ref}>{rounded}</motion.span>;
}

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

/** Section heading block: eyebrow label + animated title + optional lead. */
export function SectionHead({
  id,
  label,
  title,
  lead,
  center = false,
  light = false,
}: {
  id: string;
  label: string;
  title: string;
  lead?: ReactNode;
  center?: boolean;
  light?: boolean;
}) {
  return (
    <div
      className={`head ${center ? "head-center" : ""} ${light ? "head-light" : ""}`}
    >
      <Reveal>
        <p className="label">{label}</p>
      </Reveal>
      <Words id={id} className="h2" text={title} />
      {lead && (
        <Reveal delay={0.1}>
          <p className="lead">{lead}</p>
        </Reveal>
      )}
    </div>
  );
}

/** The original Cerrajería Ovalle Automotriz logo (never redrawn). */
export function Logo({
  className,
  priority = false,
  sizes = "180px",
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
