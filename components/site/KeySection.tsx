"use client";

import { HOTSPOTS, type HotspotId } from "@/components/three/models";
import { serviceMessage, whatsappHref } from "@/lib/contact";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "motion/react";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { EASE, Reveal, Words, useMediaQuery } from "./ui";

const KeyViewer = dynamic(() => import("@/components/three/KeyViewer"), {
  ssr: false,
  loading: () => <div className="kv kv-skeleton" aria-hidden="true" />,
});

export default function KeySection({
  onOpenService,
}: {
  onOpenService: (serviceId: string) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState<HotspotId>("lock");
  const [userPicked, setUserPicked] = useState(false);
  const pinned = useMediaQuery("(min-width: 1024px)");
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  // Scroll storytelling (desktop): each quarter of the pinned section shows
  // one button of the key until the visitor picks one themselves.
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (!pinned || userPicked) return;
    const index = Math.min(
      HOTSPOTS.length - 1,
      Math.max(0, Math.floor(p * HOTSPOTS.length)),
    );
    const next = HOTSPOTS[index].id;
    if (next !== active) setActive(next);
  });

  const pick = (id: HotspotId) => {
    setUserPicked(true);
    setActive(id);
  };

  const current = HOTSPOTS.find((h) => h.id === active) ?? HOTSPOTS[0];
  const index = HOTSPOTS.indexOf(current);

  return (
    <section
      id="llave"
      ref={ref}
      className={`keysec ${pinned ? "is-pinned" : ""}`}
      aria-labelledby="key-title"
    >
      <div className="keysec-sticky">
        <div className="keysec-bg" aria-hidden="true" />
        <div className="wrap keysec-in">
          <div className="keysec-copy">
            <Reveal>
              <p className="label label-light">Tecnología en tus manos</p>
            </Reveal>
            <Words
              id="key-title"
              className="h2 h2-light"
              text="Cada botón, un servicio"
            />
            <Reveal delay={0.1}>
              <p className="lead lead-light">
                Gira la llave y toca sus botones —incluido el cromado que abre
                la navaja— para descubrir lo que hacemos. Es una representación
                3D ilustrativa, no controla ningún vehículo.
              </p>
            </Reveal>
            <div
              className="keysec-chips"
              role="tablist"
              aria-label="Botones de la llave"
            >
              {HOTSPOTS.map((h, i) => (
                <button
                  key={h.id}
                  type="button"
                  role="tab"
                  aria-selected={active === h.id}
                  aria-controls="key-panel"
                  className={active === h.id ? "is-on" : undefined}
                  onClick={() => pick(h.id)}
                >
                  <span className="chip-n">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {h.short}
                </button>
              ))}
            </div>
          </div>

          <div className="keysec-stage">
            <KeyViewer active={active} onPress={pick} />
          </div>

          <div className="keysec-info" id="key-panel" role="tabpanel">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -14, filter: "blur(6px)" }}
                transition={{ duration: 0.45, ease: EASE }}
                className="keysec-card"
                aria-live="polite"
              >
                <span className="keysec-k">
                  {current.label} · {String(index + 1).padStart(2, "0")}/
                  {String(HOTSPOTS.length).padStart(2, "0")}
                </span>
                <h3>{current.title}</h3>
                <p>{current.text}</p>
                <div className="keysec-actions">
                  <button
                    type="button"
                    className="btn btn-glass btn-sm"
                    onClick={() => onOpenService(current.serviceId)}
                  >
                    Ver detalles
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </button>
                  <a
                    className="btn btn-primary btn-sm"
                    href={whatsappHref(serviceMessage(current.title))}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle size={16} aria-hidden="true" />
                    Consultar
                  </a>
                </div>
              </motion.div>
            </AnimatePresence>
            {pinned && (
              <div className="keysec-progress" aria-hidden="true">
                {HOTSPOTS.map((h) => (
                  <span key={h.id} className={h.id === active ? "is-on" : ""} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
