"use client";

import {
  isDuplicateSubmissionError,
  reportSubmissionEvent,
} from "@/lib/submissionErrors";
import { createClient } from "@/lib/supabase/client";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { validateQuote } from "@/lib/validation";
import { withTimeout } from "@/lib/withTimeout";
import { useRef, useState } from "react";

const MAX_NAME_LENGTH = 80;
const MAX_PHONE_LENGTH = 40;
const MAX_SERVICE_LENGTH = 1000;

export default function QuoteForm() {
  const [values, setValues] = useState({
    name: "",
    phone: "",
    service: "",
    website: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionIdRef = useRef(crypto.randomUUID());

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = values.name.trim();
    const phone = values.phone.trim();
    const service = values.service.trim();
    const nextErrors = validateQuote({ ...values, name, phone, service });

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setNotice("");
      return;
    }

    setNotice("");
    setIsSubmitting(true);
    try {
      if (!hasSupabaseEnv()) {
        throw new Error("Supabase is not configured.");
      }

      const { error } = await withTimeout(
        (signal) =>
          createClient()
            .from("quotes")
            .insert({
              name,
              phone,
              service,
              website: "",
              submission_id: submissionIdRef.current,
            })
            .abortSignal(signal),
        10000,
        "La solicitud de cotización tardó demasiado.",
      );
      if (error) throw error;
      setValues({ name: "", phone: "", service: "", website: "" });
      submissionIdRef.current = crypto.randomUUID();
      setNotice(
        "Solicitud enviada. Nos comunicaremos contigo lo antes posible.",
      );
    } catch (error) {
      const isDuplicate = isDuplicateSubmissionError(error);
      if (isDuplicate) {
        reportSubmissionEvent("duplicate", { form: "quote" }, error);
        setValues({ name: "", phone: "", service: "", website: "" });
        submissionIdRef.current = crypto.randomUUID();
        setNotice(
          "Solicitud recibida. Nos comunicaremos contigo lo antes posible.",
        );
        return;
      }
      if (error instanceof Error && error.name === "RequestTimeoutError") {
        reportSubmissionEvent(
          "timeout",
          {
            form: "quote",
            reconciliation: "same-submission-id-retry",
          },
          error,
        );
        setNotice(
          "La solicitud puede haber sido recibida. No la reenviaremos automáticamente; podés intentar nuevamente con estos mismos datos.",
        );
        return;
      }
      reportSubmissionEvent("failure", { form: "quote" }, error);
      setNotice(
        "No pudimos enviar la solicitud o la conexión tardó demasiado. Revisá los datos e intentá nuevamente.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section id="cotizacion" className="section quote-section">
      <div className="container quote-layout">
        <div>
          <p className="eyebrow">Atención personalizada</p>
          <h2>Solicita una cotización</h2>
          <p className="section-lead">
            Cuéntanos qué necesitas y prepararemos la información para
            orientarte por teléfono.
          </p>
        </div>
        <form className="quote-form" onSubmit={handleSubmit} noValidate>
          <label className="visually-hidden" htmlFor="quote-website">
            Website
          </label>
          <input
            className="visually-hidden"
            id="quote-website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                website: event.target.value,
              }))
            }
          />
          <div className="form-field">
            <label htmlFor="quote-name">Nombre</label>
            <input
              id="quote-name"
              name="name"
              type="text"
              autoComplete="name"
              value={values.name}
              maxLength={MAX_NAME_LENGTH}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "quote-name-error" : undefined}
            />
            {errors.name && (
              <p id="quote-name-error" className="field-error" role="alert">
                {errors.name}
              </p>
            )}
          </div>
          <div className="form-field">
            <label htmlFor="quote-phone">Teléfono</label>
            <input
              id="quote-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              value={values.phone}
              maxLength={MAX_PHONE_LENGTH}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  phone: event.target.value,
                }))
              }
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "quote-phone-error" : undefined}
            />
            {errors.phone && (
              <p id="quote-phone-error" className="field-error" role="alert">
                {errors.phone}
              </p>
            )}
          </div>
          <div className="form-field">
            <label htmlFor="quote-service">¿Qué servicio necesitas?</label>
            <textarea
              id="quote-service"
              name="service"
              rows={4}
              value={values.service}
              maxLength={MAX_SERVICE_LENGTH}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  service: event.target.value,
                }))
              }
              aria-invalid={Boolean(errors.service)}
              aria-describedby={[
                "quote-service-hint",
                errors.service && "quote-service-error",
              ]
                .filter(Boolean)
                .join(" ")}
            />
            {errors.service && (
              <p id="quote-service-error" className="field-error" role="alert">
                {errors.service}
              </p>
            )}
            <span id="quote-service-hint" className="field-hint">
              {values.service.length}/{MAX_SERVICE_LENGTH} caracteres
            </span>
          </div>
          <button
            type="submit"
            className="button button-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Enviando…" : "Solicitar cotización"}
          </button>
          <output className="form-notice" aria-live="polite">
            {notice}
          </output>
        </form>
      </div>
    </section>
  );
}
