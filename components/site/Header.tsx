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
  ["Tecnología", "tecnologia"],
  ["Experiencia", "experiencia"],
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
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 16);
        if (y > 520 && y > lastY + 6) setHidden(true);
        else if (y < lastY - 6 || y <= 520) setHidden(false);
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

  // Menú móvil: bloquea el scroll de la página, cierra con Escape y mantiene
  // el foco dentro del menú mientras está abierto.
  useEffect(() => {
    document.documentElement.classList.toggle("lock", open);
    if (!open) return;
    menuRef.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        burgerRef.current?.focus();
        return;
      }
      if (e.key !== "Tab") return;
      const items = [
        burgerRef.current,
        ...(menuRef.current?.querySelectorAll<HTMLElement>("a[href]") ?? []),
      ].filter(Boolean) as HTMLElement[];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("lock");
    };
  }, [open]);

  return (
    <>
      <header
        className={`hd ${scrolled || open ? "is-scrolled" : ""} ${hidden && !open ? "is-hidden" : ""}`}
      >
        <div className="hd-in">
          {/* biome-ignore lint/a11y/useValidAnchor: in-page jump link to #inicio; onClick only closes the mobile menu. */}
          <a
            href="#inicio"
            className="hd-logo"
            aria-label="Cerrajería Ovalle Automotriz, ir al inicio"
            onClick={() => setOpen(false)}
          >
            <Logo priority sizes="80px" />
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
                    transition={{ duration: 0.4, ease: EASE }}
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
              WhatsApp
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
            ref={menuRef}
            id="menu"
            className="menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            <nav aria-label="Menú móvil">
              {NAV.map(([label, id]) => (
                <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>
                  {label}
                  <ArrowRight size={20} aria-hidden="true" />
                </a>
              ))}
            </nav>
            <div className="menu-foot">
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
