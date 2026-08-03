"use client";

import { businesses } from "@/data/businesses";
import { faqs } from "@/data/faq";
import { historySection, historyTimeline } from "@/data/history";
import { automotiveServices, traditionalServices } from "@/data/services";
import type { BusinessId } from "@/types/business";
import {
  ArrowRight,
  CarFront,
  Check,
  ChevronDown,
  Clock3,
  DoorOpen,
  KeyRound,
  LockKeyhole,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";

const phoneHref = (phone: string) => `tel:${phone.replaceAll(" ", "")}`;
const businessById = (id: BusinessId) =>
  businesses.find((business) => business.id === id) ?? businesses[0];

const selectorOptions = [
  ["Casa", "traditional"],
  ["Negocio", "traditional"],
  ["Puerta", "traditional"],
  ["Candado", "traditional"],
  ["Automóvil", "automotive"],
  ["Chip", "automotive"],
  ["Control", "automotive"],
  ["Presencia", "automotive"],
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
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeBusiness, setActiveBusiness] =
    useState<BusinessId>("traditional");
  const [selectedNeed, setSelectedNeed] =
    useState<(typeof selectorOptions)[number][0]>("Casa");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [phonePanel, setPhonePanel] = useState(false);
  const phoneDialogRef = useRef<HTMLDialogElement>(null);
  const phoneCloseButtonRef = useRef<HTMLButtonElement>(null);
  const phoneTriggerRef = useRef<HTMLButtonElement>(null);

  const handleBusinessTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
  ) => {
    const currentIndex = businesses.findIndex(
      (business) => business.id === activeBusiness,
    );
    let nextIndex = currentIndex;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % businesses.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + businesses.length) % businesses.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = businesses.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    const nextBusiness = businesses[nextIndex];
    setActiveBusiness(nextBusiness.id);
    document.getElementById(`business-tab-${nextBusiness.id}`)?.focus();
  };

  useEffect(() => {
    const dialog = phoneDialogRef.current;

    if (!dialog) return;

    if (phonePanel) {
      if (!dialog.open && dialog.isConnected) {
        try {
          dialog.showModal();
        } catch {
          // Keep the React-controlled fallback visible when native modal APIs fail.
        }
      }
      phoneCloseButtonRef.current?.focus();
      return;
    }

    if (dialog.open) {
      try {
        dialog.close();
      } catch {
        // The React state and data attribute still hide the fallback dialog.
      }
    }
  }, [phonePanel]);

  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".site-header");

    if (!header) return;

    const updateHeaderState = () => {
      header.dataset.scrolled = window.scrollY > 12 ? "true" : "false";
    };

    updateHeaderState();
    window.addEventListener("scroll", updateHeaderState, { passive: true });

    return () => window.removeEventListener("scroll", updateHeaderState);
  }, []);

  const openPhonePanel = (trigger: HTMLButtonElement) => {
    phoneTriggerRef.current = trigger;
    setPhonePanel(true);
  };

  const restorePhoneTriggerFocus = () => {
    const trigger = phoneTriggerRef.current;

    if (trigger?.isConnected && !trigger.disabled) trigger.focus();
  };

  const closePhonePanel = () => {
    const dialog = phoneDialogRef.current;

    if (dialog?.open) dialog.close();
    setPhonePanel(false);
  };
  const selectedBusiness = useMemo(
    () =>
      businessById(
        selectedNeed === "Casa" ||
          selectedNeed === "Negocio" ||
          selectedNeed === "Puerta" ||
          selectedNeed === "Candado"
          ? "traditional"
          : "automotive",
      ),
    [selectedNeed],
  );
  const serviceGroups =
    activeBusiness === "traditional" ? traditionalServices : automotiveServices;

  return (
    <main>
      <header className="site-header">
        <div className="container header-inner">
          <a
            className="brand"
            href="#inicio"
            aria-label="Cerrajería Ovalle, inicio"
          >
            <Image
              className="brand-logo"
              src="/images/logo/LogoCJO-removebg-preview.avif"
              alt="Logotipo de Cerrajería Ovalle con una llave dorada"
              width={68}
              height={68}
              sizes="(max-width: 800px) 60px, 68px"
              priority
            />
          </a>
          <nav className="desktop-nav" aria-label="Navegación principal">
            {[
              ["Servicios", "#servicios"],
              ["Historia", "#historia"],
              ["Ubicaciones", "#ubicaciones"],
              ["Preguntas", "#faq"],
            ].map(([label, href]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
            <a className="nav-call" href="#contacto">
              <Phone size={16} /> Contacto
            </a>
          </nav>
          <button
            type="button"
            className="icon-button mobile-menu-button"
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </div>
        {mobileOpen && (
          <nav className="mobile-nav container" aria-label="Navegación móvil">
            {[
              ["Servicios", "#servicios"],
              ["Historia", "#historia"],
              ["Ubicaciones", "#ubicaciones"],
              ["Preguntas", "#faq"],
              ["Contacto", "#contacto"],
            ].map(([label, href]) => (
              <a key={href} href={href} onClick={() => setMobileOpen(false)}>
                {label}
                <ArrowRight size={16} />
              </a>
            ))}
          </nav>
        )}
      </header>

      <section id="inicio" className="hero">
        <div className="hero-grid" />
        <div className="container hero-content">
          <div className="hero-copy">
            <p className="eyebrow">Mazatlán · desde 1980</p>
            <h1>
              El oficio de abrir caminos, <em>una llave a la vez.</em>
            </h1>
            <p className="hero-text">
              Dos establecimientos. Un oficio que se ha aprendido, trabajado y
              continuado por generaciones en Mazatlán.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#selector">
                Encontrar mi sede <ArrowRight size={18} />
              </a>
              <a className="button button-ghost" href="#historia">
                Conocer la historia
              </a>
            </div>
          </div>
          <div className="hero-card">
            <div className="hero-photo-frame">
              <Image
                className="hero-photo"
                src={businessById("traditional").images.storefront}
                alt={businessById("traditional").images.storefrontAlt}
                fill
                sizes="(max-width: 800px) 100vw, 390px"
                priority
              />
              <div className="hero-photo-caption">
                <span>Genaro Estrada 701</span>
                <span>Centro · Mazatlán</span>
              </div>
            </div>
            <div className="hero-card-top">
              <span>OFICIO LOCAL</span>
              <LockKeyhole size={24} />
            </div>
            <div className="hero-card-key">
              <KeyRound size={190} strokeWidth={0.55} />
            </div>
            <p>Llaves · cerraduras · vehículos</p>
            <div className="hero-card-line" />
          </div>
        </div>
      </section>

      <section className="trust-strip">
        <div className="container trust-grid">
          <span>
            <ShieldCheck size={18} /> Información clara
          </span>
          <span>
            <Wrench size={18} /> Disponibilidad por confirmar
          </span>
          <span>
            <MapPin size={18} /> Dos ubicaciones en Mazatlán
          </span>
        </div>
      </section>

      <section id="selector" className="section selector-section">
        <div className="container">
          <SectionHeading
            eyebrow="¿Qué necesitas?"
            title="Te orientamos a la sede adecuada."
          >
            Elegí el tipo de trabajo y revisá el establecimiento sugerido, su
            dirección y sus teléfonos.
          </SectionHeading>
          <div className="need-selector">
            {selectorOptions.map(([label, business]) => (
              <button
                type="button"
                key={label}
                className={`need-chip ${selectedNeed === label ? "active" : ""}`}
                onClick={() => {
                  setSelectedNeed(label);
                  setActiveBusiness(business);
                }}
                aria-pressed={selectedNeed === label}
              >
                {label === "Automóvil" ? (
                  <CarFront size={18} />
                ) : label === "Chip" ||
                  label === "Control" ||
                  label === "Presencia" ? (
                  <Sparkles size={18} />
                ) : (
                  <KeyRound size={18} />
                )}
                {label}
              </button>
            ))}
          </div>
          <div className="recommendation">
            <div className="recommendation-icon">
              {selectedBusiness.id === "automotive" ? (
                <CarFront />
              ) : (
                <DoorOpen />
              )}
            </div>
            <div>
              <p className="eyebrow">
                Sede recomendada para {selectedNeed.toLowerCase()}
              </p>
              <h3>{selectedBusiness.name}</h3>
              <p>{selectedBusiness.address}</p>
            </div>
            <a
              className="button button-small"
              href={phoneHref(selectedBusiness.phone)}
            >
              Llamar <Phone size={16} />
            </a>
          </div>
        </div>
      </section>

      <section
        id="servicios"
        className={`section dark-section ${activeBusiness}`}
      >
        <div className="container">
          <SectionHeading
            eyebrow="Dos formas de vivir el oficio"
            title="La solución depende de lo que tengas enfrente."
          >
            Conocé el alcance de cada establecimiento sin promesas generales:
            confirmá siempre el caso concreto.
          </SectionHeading>
          <div
            className="business-switcher"
            role="tablist"
            aria-label="Seleccionar establecimiento"
          >
            {businesses.map((business) => (
              <button
                type="button"
                key={business.id}
                role="tab"
                id={`business-tab-${business.id}`}
                aria-controls="business-panel"
                aria-selected={activeBusiness === business.id}
                tabIndex={activeBusiness === business.id ? 0 : -1}
                className={activeBusiness === business.id ? "active" : ""}
                onClick={() => setActiveBusiness(business.id)}
                onKeyDown={handleBusinessTabKeyDown}
              >
                {business.id === "traditional" ? <KeyRound /> : <CarFront />}
                {business.name}
              </button>
            ))}
          </div>
          <div
            className="service-layout"
            id="business-panel"
            role="tabpanel"
            aria-labelledby={`business-tab-${activeBusiness}`}
          >
            <div>
              <p className="service-kicker">
                {businessById(activeBusiness).shortName}
              </p>
              <h3>{businessById(activeBusiness).description}</h3>
              <a className="text-link" href="#contacto">
                Consultar disponibilidad <ArrowRight size={16} />
              </a>
              <div
                className={`service-visual-frame ${activeBusiness === "traditional" ? "service-visual-frame-traditional" : "service-visual-frame-automotive"}`}
              >
                <Image
                  className="service-visual"
                  src={businessById(activeBusiness).images.service}
                  alt={businessById(activeBusiness).images.serviceAlt}
                  fill
                  sizes="(max-width: 800px) 100vw, 360px"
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
        </div>
      </section>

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
              <Image
                className="founder-photo"
                src={historySection.founder.image}
                alt={historySection.founder.imageAlt}
                fill
                sizes="(max-width: 800px) 100vw, 30vw"
              />
            </div>
            <div className="founder-identity">
              <span className="founder-card-label">Fundador</span>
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
            <p className="eyebrow">Continuidad del oficio</p>
            <h2>La experiencia sigue tomando distintas formas.</h2>
            <p>{historySection.continuity}</p>
            <div className="continuity-grid">
              <article className="continuity-specialty">
                <CarFront size={22} aria-hidden="true" />
                <div>
                  <h3>Sede automotriz</h3>
                  <p>Llaves, controles y soluciones para vehículos.</p>
                </div>
              </article>
              <article className="continuity-specialty">
                <KeyRound size={22} aria-hidden="true" />
                <div>
                  <h3>Sede tradicional</h3>
                  <p>Duplicado de llaves, cerraduras y servicio general.</p>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section className="section process-section">
        <div className="container">
          <SectionHeading
            eyebrow="Antes de salir"
            title="Un proceso simple y transparente."
          >
            La mejor atención empieza con información precisa.
          </SectionHeading>
          <div className="process-grid">
            {[
              [
                "01",
                "Identificá el caso",
                "Casa, negocio, puerta, candado o vehículo.",
              ],
              [
                "02",
                "Elegí la sede",
                "Tradicional para cerrajería general; automotriz para vehículos.",
              ],
              [
                "03",
                "Confirmá por teléfono",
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
          <SectionHeading
            eyebrow="Dónde encontrarnos"
            title="Dos ubicaciones, información concreta."
          >
            Abrí la búsqueda de cada sede en Google Maps y confirmá el horario
            por teléfono.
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
                  <Image
                    className="location-photo"
                    src={business.images.storefront}
                    alt={business.images.storefrontAlt}
                    fill
                    sizes="(max-width: 800px) 100vw, 50vw"
                  />
                </div>
                <div className="location-card-heading">
                  <span className="location-icon">
                    {business.id === "traditional" ? (
                      <KeyRound />
                    ) : (
                      <CarFront />
                    )}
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
                  Horario aproximado. Confirmar por teléfono.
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
            title="Sin letras chicas."
          >
            Lo que sabemos y lo que conviene confirmar.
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
              <p className="eyebrow">Hablemos de tu caso</p>
              <h2>La llave correcta empieza por una llamada.</h2>
            </div>
            <p>
              Elegí la sede según tu necesidad. Si no estás seguro, llamá y te
              orientamos.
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
                  Llamar a esta sede <Phone size={17} />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-inner">
          <a className="brand" href="#inicio">
            <Image
              className="brand-logo"
              src="/images/logo/LogoCJO-removebg-preview.avif"
              alt="Logotipo de Cerrajería Ovalle con una llave dorada"
              width={62}
              height={62}
              sizes="62px"
            />
          </a>
          <p>Oficio de cerrajería en Mazatlán.</p>
          <a href="#inicio">
            Volver arriba <ArrowRight size={15} />
          </a>
        </div>
      </footer>
      <div className="mobile-bottom-bar">
        <a href="#ubicaciones">
          <MapPin size={17} /> Ubicaciones
        </a>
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
          setPhonePanel(false);
          restorePhoneTriggerFocus();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closePhonePanel();
        }}
        onKeyDown={(event) => {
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
            aria-label="Cerrar ventana de selección de sede"
          >
            <X />
          </button>
          <p className="eyebrow">Elegí una sede</p>
          <h2 id="phone-panel-title">¿A quién querés llamar?</h2>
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
