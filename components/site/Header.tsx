"use client";

import { businesses } from "@/data/businesses";
import { DEFAULT_WA_MESSAGE, phoneHref, whatsappHref } from "@/lib/contact";
import { ArrowRight, Menu, MessageCircle, Phone, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { EASE, Logo, useOpenStatus } from "./ui";

const business = businesses[0];

export const NAV = [
  ["Servicios", "servicios"],
  ["Nosotros", "nosotros"],
  ["Historia", "historia"],
  ["Galería", "galeria"],
  ["Ubicación", "ubicacion"],
  ["Preguntas", "preguntas"],
] as const;

export default function Header() {
  const status = useOpenStatus();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 24);
        // Hide while scrolling down on long pages; show when going up.
        setHidden(y > 640 && y > lastY + 4);
        if (y < lastY - 4 || y < 640) setHidden(false);
        lastY = y;
        ticking = false;
      });
    };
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
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        burgerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header
        className={`hd ${scrolled ? "is-scrolled" : ""} ${hidden && !open ? "is-hidden" : ""}`}
      >
        <div className="hd-in">
          <a
            href="#inicio"
            className="hd-logo"
            aria-label="Cerrajería Ovalle Automotriz, ir al inicio"
          >
            <Logo priority sizes="(max-width: 700px) 120px, 150px" />
          </a>
          <nav className="hd-nav" aria-label="Principal">
            {NAV.map(([label, id]) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={active === id ? "location" : undefined}
                className={active === id ? "is-active" : undefined}
              >
                {label}
                {active === id && (
                  <motion.span
                    layoutId="nav-dot"
                    className="hd-dot"
                    transition={{ duration: 0.5, ease: EASE }}
                  />
                )}
              </a>
            ))}
          </nav>
          <div className="hd-actions">
            {status && (
              <span
                className={`pill ${status.open ? "is-open" : "is-closed"}`}
                title={status.message}
              >
                <span className="pill-dot" />
                {status.open ? "Abierto" : "Cerrado"}
              </span>
            )}
            <a
              href={whatsappHref(DEFAULT_WA_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm hd-cta"
            >
              <MessageCircle size={16} aria-hidden="true" />
              Contacto
            </a>
            <button
              ref={burgerRef}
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
            transition={{ duration: 0.6, ease: EASE }}
          >
            <nav aria-label="Menú móvil">
              {NAV.map(([label, id], index) => (
                <motion.a
                  key={id}
                  href={`#${id}`}
                  onClick={() => setOpen(false)}
                  initial={{ y: 24, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    delay: 0.15 + index * 0.05,
                    duration: 0.5,
                    ease: EASE,
                  }}
                >
                  <span className="menu-n">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {label}
                  <ArrowRight size={22} aria-hidden="true" />
                </motion.a>
              ))}
            </nav>
            <motion.div
              className="menu-foot"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <a
                href={whatsappHref(DEFAULT_WA_MESSAGE)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                <MessageCircle size={18} aria-hidden="true" /> WhatsApp
              </a>
              {[business.phone, business.alternatePhone].map((phone) => (
                <a
                  key={phone}
                  href={phoneHref(phone)}
                  className="btn btn-glass"
                >
                  <Phone size={18} aria-hidden="true" /> {phone}
                </a>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
