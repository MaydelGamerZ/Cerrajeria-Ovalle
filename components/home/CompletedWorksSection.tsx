"use client";

import { completedWorks } from "@/data/completedWorks";
import { KeyRound, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function CompletedWorksSection() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const modalRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const selectedWork =
    selectedIndex === null ? null : completedWorks[selectedIndex];

  useEffect(() => {
    if (selectedWork) closeButtonRef.current?.focus();
  }, [selectedWork]);

  useEffect(() => {
    if (!selectedWork) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeModal();
    };
    const containFocus = () => {
      const dialog = modalRef.current;
      if (dialog && !dialog.contains(document.activeElement)) {
        closeButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("focusin", containFocus, true);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("focusin", containFocus, true);
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedWork]);

  function closeModal() {
    setSelectedIndex(null);
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  }

  return (
    <section id="trabajos" className="section works-section">
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">Nuestro trabajo</p>
          <h2>Trabajos realizados</h2>
          <p className="section-lead">
            Una selección de soluciones habituales para llaves y controles
            automotrices.
          </p>
        </div>
        <div className="works-grid">
          {completedWorks.map((work, index) => (
            <button
              type="button"
              className="work-card"
              key={work.title}
              onClick={(event) => {
                triggerRef.current = event.currentTarget;
                setSelectedIndex(index);
              }}
            >
              <span className="work-placeholder" aria-hidden="true">
                <KeyRound size={42} />
              </span>
              <span className="work-card-copy">
                <strong>{work.title}</strong>
                <span>{work.description}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
      {selectedWork && (
        <div
          className="work-modal"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <dialog
            open
            ref={modalRef}
            className="work-modal-panel"
            aria-labelledby="work-modal-title"
            aria-modal="true"
            onKeyDown={(event) => {
              if (event.key !== "Tab") return;

              const focusableElements = Array.from(
                event.currentTarget.querySelectorAll<HTMLElement>(
                  'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
                ),
              );

              if (focusableElements.length === 0) return;

              const firstElement = focusableElements[0];
              const lastElement =
                focusableElements[focusableElements.length - 1];

              if (event.shiftKey && document.activeElement === firstElement) {
                event.preventDefault();
                lastElement.focus();
              } else if (
                !event.shiftKey &&
                document.activeElement === lastElement
              ) {
                event.preventDefault();
                firstElement.focus();
              }
            }}
          >
            <button
              ref={closeButtonRef}
              type="button"
              className="panel-close"
              onClick={closeModal}
              aria-label="Cerrar trabajo"
            >
              <X />
            </button>
            <span
              className="work-placeholder work-placeholder-large"
              aria-hidden="true"
            >
              <KeyRound size={58} />
            </span>
            <p className="eyebrow">Trabajo realizado</p>
            <h2 id="work-modal-title">{selectedWork.title}</h2>
            <p>{selectedWork.description}</p>
          </dialog>
        </div>
      )}
    </section>
  );
}
