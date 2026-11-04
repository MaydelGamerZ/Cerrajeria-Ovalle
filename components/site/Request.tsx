"use client";

import { steps } from "@/data/history";
import { services } from "@/data/services";
import { serviceMessage, whatsappHref } from "@/lib/contact";
import { Check, MessageCircle } from "lucide-react";
import { motion } from "motion/react";
import { type FormEvent, useState } from "react";
import { EASE, Reveal, SectionHead } from "./ui";

export default function Request() {
  const [service, setService] = useState<string>("");
  const [vehicle, setVehicle] = useState({ brand: "", model: "", year: "" });

  const selected = services.find((s) => s.id === service);
  const hasVehicle = Boolean(vehicle.brand || vehicle.model || vehicle.year);
  const progress = selected ? (hasVehicle ? 2 : 1) : 0;
  const message = serviceMessage(
    selected?.title ?? "un servicio de cerrajería automotriz",
    vehicle,
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    window.open(whatsappHref(message), "_blank", "noopener,noreferrer");
  };

  return (
    <section id="solicitar" className="sec request" aria-labelledby="rq-title">
      <div className="wrap">
        <SectionHead
          id="rq-title"
          label="Cómo solicitar un servicio"
          title="Cuatro pasos, sin formularios largos"
          lead="Prepara tu consulta aquí y continúa la conversación por WhatsApp. Solo pedimos los datos del vehículo."
        />
        <div className="rq-grid">
          <ol className="rq-steps">
            <motion.span
              className="rq-line"
              aria-hidden="true"
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, margin: "0px 0px -20% 0px" }}
              transition={{ duration: 1.4, ease: EASE }}
            />
            {steps.map((step, i) => (
              <Reveal
                as="li"
                key={step.title}
                delay={0.1 + i * 0.1}
                className={`rq-step ${i < progress ? "is-done" : ""} ${i === progress ? "is-now" : ""}`}
              >
                <span className="rq-n">
                  {i < progress ? (
                    <Check size={16} aria-hidden="true" />
                  ) : (
                    i + 1
                  )}
                </span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>

          <Reveal className="rq-card" y={40}>
            <form onSubmit={submit}>
              <fieldset className="rq-services">
                <legend>1. ¿Qué servicio necesitas?</legend>
                <div className="rq-chips">
                  {services.map((s) => (
                    <label
                      key={s.id}
                      className={service === s.id ? "is-on" : undefined}
                    >
                      <input
                        type="radio"
                        name="servicio"
                        value={s.id}
                        checked={service === s.id}
                        onChange={() => setService(s.id)}
                      />
                      {s.short}
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset className="rq-vehicle">
                <legend>2. Datos de tu automóvil</legend>
                <div className="wa-fields">
                  <label>
                    <span>Marca</span>
                    <input
                      value={vehicle.brand}
                      onChange={(e) =>
                        setVehicle({ ...vehicle, brand: e.target.value })
                      }
                      placeholder="Ej. Chevrolet"
                      autoComplete="off"
                    />
                  </label>
                  <label>
                    <span>Modelo</span>
                    <input
                      value={vehicle.model}
                      onChange={(e) =>
                        setVehicle({ ...vehicle, model: e.target.value })
                      }
                      placeholder="Ej. Aveo"
                      autoComplete="off"
                    />
                  </label>
                  <label>
                    <span>Año</span>
                    <input
                      value={vehicle.year}
                      onChange={(e) =>
                        setVehicle({
                          ...vehicle,
                          year: e.target.value.replace(/\D/g, "").slice(0, 4),
                        })
                      }
                      placeholder="Ej. 2016"
                      inputMode="numeric"
                      autoComplete="off"
                    />
                  </label>
                </div>
              </fieldset>
              <div className="rq-preview">
                <span className="rq-preview-k">
                  Mensaje que se abrirá en WhatsApp
                </span>
                <p>{message}</p>
              </div>
              <button type="submit" className="btn btn-primary btn-lg rq-send">
                <MessageCircle size={19} aria-hidden="true" />
                Consultar disponibilidad
              </button>
              <p className="wa-small">
                Al continuar se abre WhatsApp con el mensaje escrito; el envío
                lo haces tú. Puedes adjuntar fotos de tu llave o control.
              </p>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
