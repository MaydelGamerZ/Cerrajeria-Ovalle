"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import Image from "next/image";
import {
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

type ButtonId = "lock" | "unlock" | "trunk" | "alarm";

/** Hotspots over the four physical buttons of the key photo (percentages). */
const BUTTONS: {
  id: ButtonId;
  label: string;
  status: string;
  top: number;
  height: number;
}[] = [
  {
    id: "lock",
    label: "Cerrar",
    status: "Puertas cerradas",
    top: 18.6,
    height: 16.6,
  },
  {
    id: "unlock",
    label: "Abrir",
    status: "Puertas abiertas",
    top: 35.6,
    height: 17,
  },
  {
    id: "trunk",
    label: "Cajuela",
    status: "Cajuela abierta",
    top: 53,
    height: 15,
  },
  {
    id: "alarm",
    label: "Alarma",
    status: "Alarma activada",
    top: 68.4,
    height: 14.6,
  },
];

export default function KeyFob() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState<ButtonId | null>(null);
  const [pulse, setPulse] = useState(0);
  const [touched, setTouched] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-14, 14]), {
    stiffness: 120,
    damping: 14,
  });
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [12, -12]), {
    stiffness: 120,
    damping: 14,
  });

  const press = useCallback((id: ButtonId) => {
    setActive(id);
    setPulse((p) => p + 1);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setActive(null), 2400);
  }, []);

  // Gentle demo loop until the visitor presses a button themselves.
  useEffect(() => {
    if (reduce || touched) return;
    const order: ButtonId[] = ["unlock", "lock", "trunk"];
    let i = 0;
    const id = window.setInterval(() => {
      press(order[i % order.length]);
      i++;
    }, 3600);
    return () => window.clearInterval(id);
  }, [reduce, touched, press]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduce || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width - 0.5);
    py.set((event.clientY - rect.top) / rect.height - 0.5);
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  const current = BUTTONS.find((b) => b.id === active);
  const isAlarm = active === "alarm";

  return (
    <div className="fob" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="fob-disc" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            key={pulse}
            className={`fob-waves ${isAlarm ? "is-alarm" : ""}`}
            aria-hidden="true"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {[0, 1, 2].map((ring) => (
              <motion.span
                key={ring}
                initial={{ scale: 0.4, opacity: 0.9 }}
                animate={{ scale: 2.4, opacity: 0 }}
                transition={{
                  duration: 1.6,
                  delay: ring * 0.22,
                  ease: "easeOut",
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        className="fob-body"
        style={{ rotateX, rotateY }}
        animate={reduce ? undefined : { y: [0, -14, 0] }}
        transition={{
          duration: 6,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
        }}
      >
        <Image
          src="/images/business/smart-key.webp"
          alt="Llave inteligente con botones de cerrar, abrir, cajuela y alarma"
          width={731}
          height={900}
          priority
          sizes="(max-width: 900px) 62vw, 30vw"
          className="fob-img"
          draggable={false}
        />
        <span
          className={`fob-led ${active ? "is-on" : ""} ${isAlarm ? "is-alarm" : ""}`}
          aria-hidden="true"
        />
        {BUTTONS.map((button) => (
          <button
            key={button.id}
            type="button"
            className={`fob-hit ${active === button.id ? "is-pressed" : ""}`}
            style={{ top: `${button.top}%`, height: `${button.height}%` }}
            aria-label={`Botón ${button.label}`}
            onClick={() => {
              setTouched(true);
              press(button.id);
            }}
          />
        ))}
      </motion.div>

      <div className="fob-status" aria-live="polite">
        <span
          className={`fob-dot ${active ? "is-on" : ""} ${isAlarm ? "is-alarm" : ""}`}
        />
        <AnimatePresence mode="wait">
          <motion.span
            key={current?.id ?? "idle"}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -10, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {current ? current.status : "Toca un botón del control"}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}
