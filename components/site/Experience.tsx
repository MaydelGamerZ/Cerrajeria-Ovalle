"use client";

import { milestones, reasons } from "@/data/history";
import Image from "next/image";
import { Reveal, SectionHead } from "./ui";

export default function Experience() {
  return (
    <section
      id="experiencia"
      className="sec sec-light"
      aria-labelledby="xp-title"
    >
      <div className="wrap">
        <div className="xp-top">
          <div>
            <SectionHead
              id="xp-title"
              title="Más de 50 años de oficio, hoy con llaves electrónicas"
              lead="Los años en el oficio comienzan en 1967–1968. El negocio abrió formalmente el 3 de enero de 1980 y hoy se enfoca en los vehículos."
            />
            <Reveal>
              <blockquote className="xp-quote">
                Nuestra historia comenzó con una llave. Hoy seguimos trabajando
                para que cada vehículo encuentre su solución.
              </blockquote>
            </Reveal>
          </div>
          <Reveal className="xp-photos">
            <figure className="xp-ph xp-ph-a">
              <Image
                src="/images/gallery/fb-local-acceso.webp"
                alt="Local actual de Cerrajería Ovalle Automotriz en Av. Francisco Solís, con un automóvil en atención"
                width={1187}
                height={890}
                sizes="(max-width: 899px) 90vw, 46vw"
              />
              <figcaption>El local de hoy, en Av. Francisco Solís</figcaption>
            </figure>
            <figure className="xp-ph xp-ph-b">
              <Image
                src="/images/gallery/fb-programacion-modulo.webp"
                alt="Módulo electrónico conectado a un equipo programador"
                width={791}
                height={593}
                sizes="(max-width: 899px) 40vw, 20vw"
              />
            </figure>
          </Reveal>
        </div>

        <ol className="xp-line" aria-label="Línea de tiempo">
          {milestones.map((m) => (
            <li key={m.title}>
              <span className="xp-when">{m.period}</span>
              <h3>{m.title}</h3>
              <p>{m.text}</p>
            </li>
          ))}
        </ol>

        <ul className="xp-reasons">
          {reasons.map((reason) => (
            <li key={reason.title}>
              <h3>{reason.title}</h3>
              <p>{reason.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
