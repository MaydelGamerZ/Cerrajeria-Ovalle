"use client";

import { faqs } from "@/data/faq";
import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { EASE, SectionHead } from "./ui";

export default function Faq() {
  const [open, setOpen] = useState<number>(0);
  return (
    <section
      id="preguntas"
      className="sec sec-light"
      aria-labelledby="faq-title"
    >
      <div className="wrap faq-in">
        <div>
          <SectionHead
            id="faq-title"
            title="Preguntas frecuentes sobre llaves y controles"
            lead="Si no encuentras tu caso, escríbenos con la marca, modelo y año de tu automóvil."
          />
        </div>
        <div className="faq-list">
          {faqs.map((faq, i) => {
            const isOpen = open === i;
            return (
              <div
                key={faq.question}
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
                    <span>{faq.question}</span>
                    <motion.span
                      className="faq-ic"
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.25, ease: EASE }}
                    >
                      <Plus size={16} aria-hidden="true" />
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
                      transition={{ duration: 0.3, ease: EASE }}
                    >
                      <p>{faq.answer}</p>
                    </motion.section>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
