"use client";

import {
  type GalleryCategory,
  type GalleryItem,
  gallery,
  galleryCategories,
} from "@/data/gallery";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { EASE, SectionHead } from "./ui";

type Filter = "todo" | GalleryCategory;

function Lightbox({
  items,
  index,
  onClose,
  onMove,
}: {
  items: GalleryItem[];
  index: number;
  onClose: () => void;
  onMove: (delta: number) => void;
}) {
  const item = items[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.documentElement.classList.add("lock");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onMove(1);
      if (e.key === "ArrowLeft") onMove(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.classList.remove("lock");
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [onClose, onMove]);

  return (
    <motion.div
      className="lb"
      // biome-ignore lint/a11y/useSemanticElements: animated overlay viewer.
      role="dialog"
      aria-modal="true"
      aria-label={`Fotografía ${index + 1} de ${items.length}: ${item.caption}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) onMove(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <button
        type="button"
        className="lb-bg"
        onClick={onClose}
        aria-label="Cerrar"
        tabIndex={-1}
      />
      <AnimatePresence mode="wait">
        <motion.figure
          key={item.id}
          className="lb-fig"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.35, ease: EASE }}
        >
          <Image
            src={item.src}
            alt={item.alt}
            width={item.width}
            height={item.height}
            sizes="90vw"
            className="lb-img"
          />
          <figcaption>
            <span>{item.caption}</span>
            <span className="lb-count">
              {index + 1} / {items.length}
            </span>
          </figcaption>
        </motion.figure>
      </AnimatePresence>
      <button
        type="button"
        className="lb-nav lb-prev"
        onClick={() => onMove(-1)}
        aria-label="Foto anterior"
      >
        <ChevronLeft size={26} />
      </button>
      <button
        type="button"
        className="lb-nav lb-next"
        onClick={() => onMove(1)}
        aria-label="Foto siguiente"
      >
        <ChevronRight size={26} />
      </button>
      <button
        ref={closeRef}
        type="button"
        className="lb-x"
        onClick={onClose}
        aria-label="Cerrar visor"
      >
        <X size={24} />
      </button>
    </motion.div>
  );
}

export default function Gallery() {
  const [filter, setFilter] = useState<Filter>("todo");
  const [open, setOpen] = useState<number | null>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  // Only show filters that actually have photos.
  const filters = galleryCategories.filter((c) =>
    gallery.some((g) => g.category === c.id),
  );
  const items =
    filter === "todo" ? gallery : gallery.filter((g) => g.category === filter);

  const move = useCallback(
    (delta: number) =>
      setOpen((i) =>
        i === null ? i : (i + delta + items.length) % items.length,
      ),
    [items.length],
  );
  const close = useCallback(() => setOpen(null), []);

  // Mide cuánto queda por recorrer para mostrar u ocultar las flechas.
  const updateEdges = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateEdges();
  }, [updateEdges, items]);

  const scrollByPage = useCallback((direction: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: "smooth" });
  }, []);

  return (
    <section id="galeria" className="sec gal" aria-labelledby="gal-title">
      <div className="wrap">
        <div className="gal-top">
          <SectionHead
            id="gal-title"
            title="Trabajos reales, hechos en nuestro local"
            lead="Llaves, controles y equipos de programación, fotografiados en Cerrajería Ovalle."
          />
          <fieldset className="gal-filters">
            <legend className="sr-only">Filtrar fotografías</legend>
            <LayoutGroup id="gal-filter">
              {[{ id: "todo" as const, label: "Todo" }, ...filters].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={filter === f.id}
                  onClick={() => {
                    setFilter(f.id);
                    setOpen(null);
                  }}
                >
                  {filter === f.id && (
                    <motion.span
                      layoutId="gal-pill"
                      className="gal-pill"
                      transition={{ duration: 0.4, ease: EASE }}
                    />
                  )}
                  <span className="gal-f-t">{f.label}</span>
                </button>
              ))}
            </LayoutGroup>
          </fieldset>
        </div>

        <div className="gal-car">
          <button
            type="button"
            className="gal-nav gal-prev"
            onClick={() => scrollByPage(-1)}
            disabled={!canPrev}
            aria-label="Fotos anteriores"
            tabIndex={canPrev ? 0 : -1}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <motion.ul
            className="gal-grid"
            layout
            ref={trackRef}
            onScroll={updateEdges}
          >
          <AnimatePresence mode="popLayout">
            {items.map((item, i) => (
              <motion.li
                key={item.id}
                layout
                className={`gal-item ${item.height > item.width * 1.2 ? "is-tall" : ""}`}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{
                  duration: 0.4,
                  delay: Math.min(i, 6) * 0.03,
                  ease: EASE,
                }}
              >
                <button
                  type="button"
                  className="gal-btn"
                  onClick={() => setOpen(i)}
                  aria-label={`Ampliar: ${item.caption}`}
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    sizes="(max-width: 759px) 72vw, (max-width: 1039px) 36vw, 300px"
                    loading="lazy"
                  />
                  <span className="gal-cap">
                    <span>{item.caption}</span>
                    <Expand size={16} aria-hidden="true" />
                  </span>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
          </motion.ul>
          <button
            type="button"
            className="gal-nav gal-next"
            onClick={() => scrollByPage(1)}
            disabled={!canNext}
            aria-label="Más fotos"
            tabIndex={canNext ? 0 : -1}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
        <p className="gal-src">
          Fotografías de la página oficial de Cerrajería Ovalle Automotriz en
          Facebook.
        </p>
      </div>
      <AnimatePresence>
        {open !== null && items[open] && (
          <Lightbox items={items} index={open} onClose={close} onMove={move} />
        )}
      </AnimatePresence>
    </section>
  );
}
