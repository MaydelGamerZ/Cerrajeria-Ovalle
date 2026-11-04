"use client";

import { faqs } from "@/data/faq";
import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { EASE, Reveal, SectionHead } from "./ui";

export default function Faq() {
  const [open, setOpen] = useState<number>(0);
  return (
    <section id="preguntas" className="sec faq" aria-labelledby="faq-title">
      <div className="wrap faq-in">
        <SectionHead
          id="faq-title"
          label="Preguntas frecuentes"
          title="Resolvemos tus dudas"
          center
        />
        <div className="faq-list">
          {faqs.map((faq, i) => {
            const isOpen = open === i;
            return (
              <Reveal
                key={faq.question}
                delay={Math.min(i, 5) * 0.03}
                className={`faq-item ${isOpen ? "is-open" : ""}`}
              >
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-${i}`}
                    id={`faq-q-${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    <span className="faq-n">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="faq-q">{faq.question}</span>
                    <motion.span
                      className="faq-ic"
                      animate={{ rotate: isOpen ? 135 : 0 }}
                      transition={{ duration: 0.4, ease: EASE }}
                    >
                      <Plus size={18} aria-hidden="true" />
                    </motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.section
                      id={`faq-${i}`}
                      aria-labelledby={`faq-q-${i}`}
                      className="faq-a"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: EASE }}
                    >
                      <p>{faq.answer}</p>
                    </motion.section>
                  )}
                </AnimatePresence>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
