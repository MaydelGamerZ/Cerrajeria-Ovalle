"use client";

import { steps } from "@/data/history";
import { services } from "@/data/services";
import { serviceMessage, whatsappHref } from "@/lib/contact";
import { Check, MessageCircle } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Reveal, SectionHead } from "./ui";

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
    <section
      id="solicitar"
      className="sec sec-light"
      aria-labelledby="rq-title"
    >
      <div className="wrap rq-grid">
        <div className="rq-copy">
          <SectionHead
            id="rq-title"
            title="Cuéntanos qué necesitas y sigue por WhatsApp"
            lead="Elige el servicio y, si quieres, los datos de tu automóvil. Solo preparamos el mensaje; tú decides cuándo enviarlo."
          />
          <ol className="rq-steps">
            {steps.map((step, i) => (
              <li
                key={step.title}
                className={`rq-step ${i < progress ? "is-done" : ""} ${i === progress ? "is-now" : ""}`}
              >
                <span className="rq-n">
                  {i < progress ? (
                    <Check size={15} aria-hidden="true" />
                  ) : (
                    i + 1
                  )}
                </span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <Reveal className="rq-card">
          <form onSubmit={submit}>
            <fieldset>
              <legend>¿Qué servicio necesitas?</legend>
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
            <fieldset>
              <legend>Tu automóvil (opcional)</legend>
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
              Abrir WhatsApp con este mensaje
            </button>
            <p className="wa-small">
              Puedes adjuntar fotos de tu llave o control en la conversación.
            </p>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
