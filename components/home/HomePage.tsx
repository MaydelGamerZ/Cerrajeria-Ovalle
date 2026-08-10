"use client";

import CompletedWorksSection from "@/components/home/CompletedWorksSection";
import QuoteForm from "@/components/home/QuoteForm";
import ReviewsSection from "@/components/home/ReviewsSection";
import { businesses } from "@/data/businesses";
import { faqs } from "@/data/faq";
import { historySection, historyTimeline } from "@/data/history";
import { automotiveServices } from "@/data/services";
import type { BusinessId } from "@/types/business";
import {
  ArrowRight,
  CarFront,
  Check,
  ChevronDown,
  Clock3,
  KeyRound,
  LockKeyhole,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  Wrench,
  X,
} from "lucide-react";
import Image, { type ImageProps } from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

const phoneHref = (phone: string) => `tel:${phone.replaceAll(" ", "")}`;
const businessById = (id: BusinessId) =>
  businesses.find((business) => business.id === id) ?? businesses[0];

const selectorOptions = ["Automóvil", "Chip", "Control", "Presencia"] as const;
const HEADER_SCROLL_THRESHOLD = 12;

const sectionNavigation = [
  ["Servicios", "servicios"],
  ["Nuestra historia", "historia"],
  ["Ubicación", "ubicaciones"],
  ["Preguntas", "faq"],
  ["Redes sociales", "redes-sociales"],
] as const;

function SectionHeading({
  eyebrow,
  title,
  children,
}: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="section-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {children && <p className="section-lead">{children}</p>}
    </div>
  );
}

function ResilientImage({
  fallbackSrc,
  onError,
  src,
  ...props
}: ImageProps & { fallbackSrc: string }) {
  const [imageSrc, setImageSrc] = useState<ImageProps["src"]>(src);

  useEffect(() => {
    setImageSrc(src);
  }, [src]);

  return (
    <Image
      {...props}
      src={imageSrc}
      onError={(event) => {
        if (imageSrc !== fallbackSrc) setImageSrc(fallbackSrc);
        onError?.(event);
      }}
    />
  );
}

function PhoneLinks({
  business,
}: { business: ReturnType<typeof businessById> }) {
  return (
    <div className="phone-links">
      <a href={phoneHref(business.phone)}>
        <Phone size={16} aria-hidden="true" /> {business.phone}
      </a>
      <a href={phoneHref(business.alternatePhone)}>
        <Phone size={16} aria-hidden="true" /> {business.alternatePhone}
      </a>
    </div>
  );
}

export default function HomePage() {
  const headerRef = useRef<HTMLElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedNeed, setSelectedNeed] =
    useState<(typeof selectorOptions)[number]>("Automóvil");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [phonePanel, setPhonePanel] = useState(false);
  const [phoneDialogFallbackOpen, setPhoneDialogFallbackOpen] = useState(false);
  const phoneDialogRef = useRef<HTMLDialogElement>(null);
  const phoneCloseButtonRef = useRef<HTMLButtonElement>(null);
  const phoneTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileNavRef = useRef<HTMLElement>(null);
  const phoneFocusRestoredRef = useRef(false);
  const closeMobileMenu = useCallback(() => {
    setMobileOpen(false);
    mobileMenuButtonRef.current?.focus();
  }, []);

  const scrollToSection = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>, sectionId: string) => {
      event.preventDefault();
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    },
    [],
  );

  const restorePhoneTriggerFocus = useCallback(() => {
    if (phoneFocusRestoredRef.current) return;

    phoneFocusRestoredRef.current = true;
    const trigger = phoneTriggerRef.current;

    if (trigger?.isConnected && !trigger.disabled) trigger.focus();
  }, []);

  useEffect(() => {
    const dialog = phoneDialogRef.current;

    if (!dialog) return;

    if (phonePanel) {
      if (!dialog.open && dialog.isConnected) {
        try {
          dialog.showModal();
        } catch {
          setPhoneDialogFallbackOpen(true);
        }
      }
      if (!dialog.open) setPhoneDialogFallbackOpen(true);
      return;
    }

    setPhoneDialogFallbackOpen(false);
    if (dialog.open) {
      try {
        dialog.close();
      } catch {
        // The React state and data attribute still hide the fallback dialog.
      }
    }
  }, [phonePanel]);

  useEffect(() => {
    if (
      phonePanel &&
      (phoneDialogFallbackOpen || phoneDialogRef.current?.open)
    ) {
      phoneCloseButtonRef.current?.focus();
    }
  }, [phonePanel, phoneDialogFallbackOpen]);

  useEffect(() => {
    const dialog = phoneDialogRef.current;
    const isFallbackOpen =
      phonePanel && phoneDialogFallbackOpen && dialog && !dialog.open;

    if (!isFallbackOpen) return;

    const focusableSelector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const focusableInDialog = () =>
      Array.from(dialog.querySelectorAll<HTMLElement>(focusableSelector));
    const backgroundElements = Array.from(
      dialog.parentElement?.children ?? [],
    ).filter(
      (element): element is HTMLElement =>
        element instanceof HTMLElement && element !== dialog,
    );
    const supportsInert = "inert" in HTMLElement.prototype;
    const originalInert = new Map<HTMLElement, boolean>();
    const fallbackTabIndexes = new Map<HTMLElement, string | null>();
    const fallbackAriaHidden = new Map<HTMLElement, string | null>();

    for (const element of backgroundElements) {
      if (supportsInert) {
        const inertElement = element as HTMLElement & { inert: boolean };
        originalInert.set(element, inertElement.inert);
        inertElement.inert = true;
      } else {
        fallbackAriaHidden.set(element, element.getAttribute("aria-hidden"));
        element.setAttribute("aria-hidden", "true");
        for (const focusable of element.querySelectorAll<HTMLElement>(
          focusableSelector,
        )) {
          fallbackTabIndexes.set(focusable, focusable.getAttribute("tabindex"));
          focusable.setAttribute("tabindex", "-1");
        }
      }
    }

    const containFocus = () => {
      const active = document.activeElement;
      if (active && dialog.contains(active)) return;
      focusableInDialog()[0]?.focus();
    };
    const containTab = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;

      const focusable = focusableInDialog();
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (!first || !last) return;
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (active === last || !dialog.contains(active))
      ) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("focusin", containFocus, true);
    document.addEventListener("keydown", containTab, true);

    return () => {
      document.removeEventListener("focusin", containFocus, true);
      document.removeEventListener("keydown", containTab, true);

      if (supportsInert) {
        for (const [element, inert] of originalInert) {
          (element as HTMLElement & { inert: boolean }).inert = inert;
        }
      } else {
        for (const element of backgroundElements) {
          const ariaHidden = fallbackAriaHidden.get(element);
          if (ariaHidden === null || ariaHidden === undefined) {
            element.removeAttribute("aria-hidden");
          } else {
            element.setAttribute("aria-hidden", ariaHidden);
          }
        }
        for (const [focusable, tabIndex] of fallbackTabIndexes) {
          if (tabIndex === null) focusable.removeAttribute("tabindex");
          else focusable.setAttribute("tabindex", tabIndex);
        }
      }

      restorePhoneTriggerFocus();
    };
  }, [phonePanel, phoneDialogFallbackOpen, restorePhoneTriggerFocus]);

  useEffect(() => {
    let focusFrame: number | undefined;

    if (mobileOpen) {
      focusFrame = requestAnimationFrame(() => {
        mobileNavRef.current
          ?.querySelector<HTMLButtonElement>("button:not([disabled])")
          ?.focus();
      });
    }

    const closeForDesktop = () => {
      if (window.matchMedia("(min-width: 821px)").matches && mobileOpen) {
        closeMobileMenu();
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && mobileOpen) {
        event.preventDefault();
        closeMobileMenu();
      }
    };

    window.addEventListener("resize", closeForDesktop);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      if (focusFrame !== undefined) cancelAnimationFrame(focusFrame);
      window.removeEventListener("resize", closeForDesktop);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [closeMobileMenu, mobileOpen]);

  useEffect(() => {
    const header = headerRef.current;

    if (!header) return;

    let frame: number | undefined;
    let scrolled = false;

    const updateHeaderState = () => {
      frame = undefined;
      const nextScrolled = window.scrollY > HEADER_SCROLL_THRESHOLD;

      if (nextScrolled === scrolled) return;

      scrolled = nextScrolled;
      header.dataset.scrolled = nextScrolled ? "true" : "false";
    };
    const scheduleHeaderStateUpdate = () => {
      if (frame !== undefined) return;
      frame = requestAnimationFrame(updateHeaderState);
    };

    scrolled = window.scrollY > HEADER_SCROLL_THRESHOLD;
    header.dataset.scrolled = scrolled ? "true" : "false";
    window.addEventListener("scroll", scheduleHeaderStateUpdate, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", scheduleHeaderStateUpdate);
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, []);

  const openPhonePanel = (trigger: HTMLButtonElement) => {
    phoneTriggerRef.current = trigger;
    phoneFocusRestoredRef.current = false;
    setPhonePanel(true);
  };

  const closePhonePanel = () => {
    const dialog = phoneDialogRef.current;

    if (dialog?.open) {
      dialog.close();
    } else {
      restorePhoneTriggerFocus();
    }
    setPhoneDialogFallbackOpen(false);
    setPhonePanel(false);
  };
  const automotiveBusiness = businessById("automotive");
  const serviceGroups = automotiveServices;

  return (
    <main>
      <header ref={headerRef} className="site-header" data-scrolled="false">
        <div className="container header-inner">
          <button
            type="button"
            className="brand"
            aria-label="Cerrajería Ovalle, inicio"
            onClick={(event) => scrollToSection(event, "inicio")}
          >
            <ResilientImage
              className="brand-logo"
              src="/images/logo/logo-cerrajeria-ovalle.png"
              alt="Cerrajería Ovalle Automotriz Mazatlán"
              width={150}
              height={58}
              sizes="(max-width: 800px) 115px, 150px"
              priority
              fallbackSrc="/images/logo/logo-cerrajeria-ovalle.png"
            />
          </button>
          <nav className="desktop-nav" aria-label="Navegación principal">
            {sectionNavigation.map(([label, sectionId]) => (
              <button
                type="button"
                key={sectionId}
                onClick={(event) => scrollToSection(event, sectionId)}
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              className="nav-call"
              onClick={(event) => scrollToSection(event, "contacto")}
            >
              <Phone size={16} /> Contacto
            </button>
          </nav>
          <button
            type="button"
            className="icon-button mobile-menu-button"
            ref={mobileMenuButtonRef}
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() =>
              mobileOpen ? closeMobileMenu() : setMobileOpen(true)
            }
          >
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </div>
        {mobileOpen && (
          <nav
            ref={mobileNavRef}
            id="mobile-navigation"
            className="mobile-nav container"
            aria-label="Navegación móvil"
          >
            {[...sectionNavigation, ["Contacto", "contacto"]].map(
              ([label, sectionId]) => (
                <button
                  type="button"
                  key={sectionId}
                  onClick={(event) => {
                    scrollToSection(event, sectionId);
                    closeMobileMenu();
                  }}
                >
                  {label}
                  <ArrowRight size={16} />
                </button>
              ),
            )}
          </nav>
        )}
      </header>

      <section id="inicio" className="hero">
        <div className="hero-grid" />
        <div className="container hero-content">
          <div className="hero-copy">
            <p className="eyebrow">
              Mazatlán · establecimiento fundado en 1980
            </p>
            <h1>
              Más de cinco décadas <em>abriendo caminos.</em>
            </h1>
            <p className="hero-text">
              Una historia de trabajo iniciada por José Ovalle Durán y una
              experiencia que hoy continúa en soluciones de cerrajería
              automotriz en Mazatlán.
            </p>
            <div className="hero-actions">
              <button
                type="button"
                className="button button-primary"
                onClick={(event) => scrollToSection(event, "selector")}
              >
                Ver servicios <ArrowRight size={18} />
              </button>
              <button
                type="button"
                className="button button-ghost"
                onClick={(event) => scrollToSection(event, "historia")}
              >
                Conocer nuestra historia
              </button>
            </div>
          </div>
          <div className="hero-card">
            <div className="hero-photo-frame">
              <ResilientImage
                className="hero-photo"
                src={automotiveBusiness.images.storefront}
                alt={automotiveBusiness.images.storefrontAlt}
                fill
                sizes="(max-width: 800px) 100vw, 390px"
                priority
                fallbackSrc="/images/business/automotive-storefront.webp"
              />
              <div className="hero-photo-caption">
                <span>Av. Francisco Solís número 07</span>
                <span>
                  Colonia Francisco Villa · C.P. 82127 · Mazatlán, Sinaloa
                </span>
              </div>
            </div>
            <div className="hero-card-top">
              <span>TRADICIÓN Y TECNOLOGÍA</span>
              <LockKeyhole size={24} />
            </div>
            <div className="hero-card-key">
              <KeyRound size={190} strokeWidth={0.55} />
            </div>
            <p>Llaves · chips · controles · vehículos</p>
            <div className="hero-card-line" />
          </div>
        </div>
      </section>

      <section className="trust-strip">
        <div className="container trust-grid">
          <span>
            <ShieldCheck size={18} /> Más de 50 años de experiencia en el oficio
          </span>
          <span>
            <Wrench size={18} /> Atención y disponibilidad por confirmar
          </span>
          <span>
            <MapPin size={18} /> {automotiveBusiness.address}
          </span>
        </div>
      </section>

      <section id="selector" className="section selector-section">
        <div className="container">
          <SectionHeading
            eyebrow="¿Qué necesita tu vehículo?"
            title="Encuentra la solución adecuada para volver a la ruta."
          >
            Elige el tipo de servicio y comunícate con nosotros para confirmar
            disponibilidad según la marca, el modelo y el año de tu vehículo.
          </SectionHeading>
          <div className="need-selector">
            {selectorOptions.map((label) => (
              <button
                type="button"
                key={label}
                className={`need-chip ${selectedNeed === label ? "active" : ""}`}
                onClick={() => setSelectedNeed(label)}
                aria-pressed={selectedNeed === label}
              >
                <CarFront size={18} />
                {label}
              </button>
            ))}
          </div>
          <div className="recommendation">
            <div className="recommendation-icon">
              <CarFront />
            </div>
            <div>
              <p className="eyebrow">
                Servicio relacionado con: {selectedNeed.toLowerCase()}
              </p>
              <h3>{automotiveBusiness.name}</h3>
              <p>{automotiveBusiness.name}</p>
              <p>{automotiveBusiness.address}</p>
            </div>
            <a
              className="button button-small"
              href={phoneHref(automotiveBusiness.phone)}
            >
              Llamar <Phone size={16} />
            </a>
          </div>
        </div>
      </section>

      <section id="servicios" className="section dark-section automotive">
        <div className="container">
          <SectionHeading
            eyebrow="Cerrajería automotriz"
            title="Experiencia tradicional con tecnología actual."
          >
            Atención especializada en llaves automotrices, chips, controles,
            aperturas y sistemas de acceso para vehículos en Mazatlán.
          </SectionHeading>
          <div className="service-layout" id="business-panel" role="tabpanel">
            <div>
              <p className="service-kicker">SERVICIOS PARA VEHÍCULOS</p>
              <h3>{automotiveBusiness.description}</h3>
              <button
                type="button"
                className="text-link"
                onClick={(event) => scrollToSection(event, "contacto")}
              >
                Consultar disponibilidad <ArrowRight size={16} />
              </button>
              <div className="service-visual-frame service-visual-frame-automotive">
                <ResilientImage
                  className="service-visual"
                  src={automotiveBusiness.images.service}
                  alt={automotiveBusiness.images.serviceAlt}
                  fill
                  sizes="(max-width: 800px) 100vw, 360px"
                  fallbackSrc="/images/business/automotive-key.webp"
                />
              </div>
            </div>
            <ul className="service-list">
              {serviceGroups.map((service) => (
                <li key={service}>
                  <Check size={17} />
                  {service}
                </li>
              ))}
            </ul>
          </div>
          <p className="small-note">
            La disponibilidad y compatibilidad de cada servicio deben
            confirmarse por teléfono.
          </p>
        </div>
      </section>

      <QuoteForm />
      <ReviewsSection />
      <CompletedWorksSection />

      <section id="historia" className="section history-section">
        <div className="container history-editorial">
          <div className="history-manifest">
            <div className="history-manifest-copy">
              <p className="eyebrow">{historySection.eyebrow}</p>
              <h2>{historySection.title}</h2>
              <p className="section-lead">{historySection.lead}</p>
            </div>
            <div className="history-key-mark" aria-hidden="true">
              <KeyRound size={150} strokeWidth={0.55} />
            </div>
          </div>
          <article
            className="founder-card"
            aria-label={`${historySection.founder.name}, ${historySection.founder.role}`}
          >
            <div className="founder-photo-frame">
              <ResilientImage
                className="founder-photo"
                src={historySection.founder.image}
                alt={historySection.founder.imageAlt}
                fill
                sizes="(max-width: 800px) 100vw, 30vw"
                fallbackSrc="/images/business/founder-jose-ovalle.webp"
              />
            </div>
            <div className="founder-identity">
              <span className="founder-card-label">FUNDADOR</span>
              <strong>{historySection.founder.name}</strong>
              <span>{historySection.founder.role}</span>
            </div>
            <KeyRound
              className="founder-key-mark"
              size={96}
              strokeWidth={0.55}
              aria-hidden="true"
            />
          </article>
          <div className="history-milestones" aria-label="Hitos de la historia">
            {historyTimeline.map((item, index) => (
              <article className="milestone-card" key={item.period}>
                <span className="milestone-index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="timeline-period">{item.period}</p>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section continuity-section">
        <div className="container continuity-card">
          <div className="continuity-symbol">
            <KeyRound size={28} />
          </div>
          <div>
            <p className="eyebrow">
              Del oficio tradicional a la tecnología automotriz
            </p>
            <h2>La experiencia permanece, aunque las llaves hayan cambiado.</h2>
            <p>{historySection.continuity}</p>
            <div className="continuity-grid">
              <article className="continuity-specialty">
                <CarFront size={22} aria-hidden="true" />
                <div>
                  <h3>Especialización actual</h3>
                  <p>
                    Llaves automotrices, chips, controles, aperturas y sistemas
                    de acceso vehicular.
                  </p>
                </div>
              </article>
            </div>
            <p className="small-note">
              No existe una fecha pública confirmada para el inicio exacto de la
              especialización automotriz.
            </p>
          </div>
        </div>
      </section>

      <section className="section process-section">
        <div className="container">
          <SectionHeading
            eyebrow="Antes de visitarnos"
            title="Ayúdanos a identificar la solución correcta."
          >
            Comparte algunos datos de tu vehículo para orientarte mejor antes de
            acudir.
          </SectionHeading>
          <div className="process-grid">
            {[
              [
                "01",
                "Identifica el caso",
                "Llave, control, chip, presencia o apertura de vehículo.",
              ],
              [
                "02",
                "Describe tu vehículo",
                "Marca, modelo y año ayudan a confirmar la solución adecuada.",
              ],
              [
                "03",
                "Confirma por teléfono",
                "Horarios, disponibilidad y condiciones pueden variar.",
              ],
            ].map(([number, title, text]) => (
              <div className="process-card" key={number}>
                <span>{number}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="ubicaciones" className="section locations-section">
        <div className="container">
          <SectionHeading eyebrow="Ubicación" title="Visítanos en Mazatlán.">
            Consulta la ubicación en Google Maps y confirma el horario por
            teléfono antes de acudir.
          </SectionHeading>
          <div className="locations-grid">
            {businesses.map((business) => (
              <article
                className={`location-card ${business.accent}`}
                key={business.id}
              >
                <div
                  className={`location-photo-frame location-photo-frame-${business.id}`}
                >
                  <ResilientImage
                    className="location-photo"
                    src={business.images.storefront}
                    alt={business.images.storefrontAlt}
                    fill
                    sizes="(max-width: 800px) 100vw, 50vw"
                    fallbackSrc="/images/business/automotive-storefront.webp"
                  />
                </div>
                <div className="location-card-heading">
                  <span className="location-icon">
                    <CarFront />
                  </span>
                  <span className="location-label">{business.shortName}</span>
                </div>
                <h3>{business.name}</h3>
                <div className="location-detail">
                  <MapPin size={18} />
                  <span>{business.address}</span>
                </div>
                <div className="location-detail">
                  <Clock3 size={18} />
                  <span>
                    {business.hours.map((hour) => (
                      <span key={hour}>{hour}</span>
                    ))}
                  </span>
                </div>
                <PhoneLinks business={business} />
                <a
                  className="map-link"
                  href={business.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Ver en Google Maps <ArrowRight size={16} />
                </a>
                <p className="small-note">
                  La atención y disponibilidad deben confirmarse por teléfono.
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="section faq-section">
        <div className="container faq-layout">
          <SectionHeading
            eyebrow="Preguntas frecuentes"
            title="Respuestas claras antes de visitarnos."
          >
            Consulta información útil sobre servicios, horarios y ubicación.
          </SectionHeading>
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <div className="faq-item" key={faq.question}>
                <button
                  type="button"
                  className="faq-question"
                  id={`faq-question-${index}`}
                  aria-expanded={openFaq === index}
                  aria-controls={`faq-answer-${index}`}
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    size={19}
                    className={openFaq === index ? "rotate" : ""}
                  />
                </button>
                {openFaq === index && (
                  <section
                    className="faq-answer"
                    id={`faq-answer-${index}`}
                    aria-labelledby={`faq-question-${index}`}
                  >
                    <p>{faq.answer}</p>
                  </section>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="contacto" className="contact-section">
        <div className="container">
          <div className="contact-heading">
            <div>
              <p className="eyebrow">Contacto</p>
              <h2>Comunícate con nosotros.</h2>
            </div>
            <p>
              Comunícate para confirmar disponibilidad según la marca, el modelo
              y el año de tu vehículo.
            </p>
          </div>
          <div className="contact-grid">
            {businesses.map((business) => (
              <div className="contact-card" key={business.id}>
                <p className="service-kicker">{business.shortName}</p>
                <h3>{business.name}</h3>
                <PhoneLinks business={business} />
                <a
                  className="button button-primary full-button"
                  href={phoneHref(business.phone)}
                >
                  Llamar a la cerrajería <Phone size={17} />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-inner">
          <button
            type="button"
            className="brand"
            onClick={(event) => scrollToSection(event, "inicio")}
          >
            <ResilientImage
              className="brand-logo"
              src="/images/logo/logo-cerrajeria-ovalle.png"
              alt="Cerrajería Ovalle Automotriz Mazatlán"
              width={180}
              height={75}
              sizes="180px"
              fallbackSrc="/images/logo/logo-cerrajeria-ovalle.png"
            />
          </button>
          <p>Cerrajería Ovalle Automotriz Mazatlán.</p>
          <p>Mazatlán, Sinaloa · Establecimiento fundado en 1980</p>
          <nav
            id="redes-sociales"
            className="footer-social"
            aria-labelledby="footer-social-title"
          >
            <h2 id="footer-social-title">Redes sociales</h2>
            <div className="footer-social-links">
              <a
                href="https://www.tiktok.com/@cerrajeriaovalle?_r=1&_t=ZS-98bhKBvHvSy"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok de Cerrajería Ovalle"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M16.6 5.8a4.7 4.7 0 0 0 2.8 1v2.7a7.4 7.4 0 0 1-2.8-.6v5.8a5.3 5.3 0 1 1-4.6-5.2v2.8a2.5 2.5 0 1 0 1.8 2.4V3h2.8v2.8Z" />
                </svg>
                <span>TikTok</span>
              </a>
              <a
                href="https://www.facebook.com/share/1GHxq9U5rx/?mibextid=wwXIfr"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook de Cerrajería Ovalle"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M13.5 21v-7h2.4l.4-2.8h-2.8V9.4c0-.8.2-1.4 1.4-1.4h1.5V5.5c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2h-2.5V14h2.5v7h3Z" />
                </svg>
                <span>Facebook</span>
              </a>
            </div>
          </nav>
          <button
            type="button"
            onClick={(event) => scrollToSection(event, "inicio")}
          >
            Volver arriba <ArrowRight size={15} />
          </button>
        </div>
      </footer>
      <div className="mobile-bottom-bar">
        <button
          type="button"
          onClick={(event) => scrollToSection(event, "ubicaciones")}
        >
          <MapPin size={17} /> Ubicación
        </button>
        <button
          type="button"
          onClick={(event) => openPhonePanel(event.currentTarget)}
        >
          <Phone size={17} /> Llamar
        </button>
      </div>
      <dialog
        ref={phoneDialogRef}
        className="modal-backdrop"
        aria-modal="true"
        aria-labelledby="phone-panel-title"
        onCancel={(event) => {
          event.preventDefault();
          closePhonePanel();
        }}
        onClose={() => {
          setPhoneDialogFallbackOpen(false);
          setPhonePanel(false);
          restorePhoneTriggerFocus();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closePhonePanel();
        }}
        onKeyDown={(event) => {
          const dialog = phoneDialogRef.current;
          const isFallback = phoneDialogFallbackOpen && !dialog?.open;

          if (event.key === "Tab" && isFallback && dialog) {
            const focusable = Array.from(
              dialog.querySelectorAll<HTMLElement>(
                'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
              ),
            );
            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (first && last) {
              const active = document.activeElement;
              if (
                event.shiftKey &&
                (active === first || !dialog.contains(active))
              ) {
                event.preventDefault();
                last.focus();
              } else if (
                !event.shiftKey &&
                (active === last || !dialog.contains(active))
              ) {
                event.preventDefault();
                first.focus();
              }
            }
          }

          if (
            event.key === "Escape" ||
            (event.key === "Enter" && event.target === event.currentTarget)
          ) {
            event.preventDefault();
            closePhonePanel();
          }
        }}
        data-phone-open={phonePanel ? "true" : "false"}
      >
        <div className="phone-panel" aria-labelledby="phone-panel-title">
          <button
            ref={phoneCloseButtonRef}
            type="button"
            className="panel-close"
            onClick={closePhonePanel}
            aria-label="Cerrar ventana de llamada"
          >
            <X />
          </button>
          <p className="eyebrow">Cerrajería Ovalle Automotriz</p>
          <h2 id="phone-panel-title">Comunícate con nosotros</h2>
          <p className="small-note">
            Lunes a viernes 9:00 a. m. a 7:00 p. m.; sábados 9:00 a. m. a 5:00
            p. m.; domingos cerrado.
          </p>
          {businesses.map((business) => (
            <div className="panel-business" key={business.id}>
              <strong>{business.name}</strong>
              <PhoneLinks business={business} />
            </div>
          ))}
        </div>
      </dialog>
    </main>
  );
}
