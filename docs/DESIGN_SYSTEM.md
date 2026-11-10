# Sistema de diseño — Cerrajería Ovalle Automotriz (v6 "Automotive Precision")

Rediseño enfocado en precisión automotriz y tecnología: composición oscura y editorial, con el turquesa del local como único acento de acción. El Hero original (foto de fachada con parallax, logo grande y marquesina de servicios) se conserva sin cambios a pedido explícito; el resto de la página se reconstruyó. Variables CSS en `app/globals.css` (`:root`); estilos del mapa en `app/map.css` (sin tocar).

## Paleta

| Token | HEX | Uso |
|---|---|---|
| `--turq` | `#06bd92` | Acento de acción único: botones primarios, estados activos, progreso |
| `--turq-strong` | `#04795f` | Texto turquesa sobre fondo claro (contraste AA) |
| `--navy` / `--navy-deep` / `--navy-950` | `#10315a` / `#0a2140` / `#061425` | Superficies oscuras, de clara a más profunda |
| `--paper` / `--paper-2` / `--paper-3` | `#dddee1` / `#eceef0` / `#f5f6f7` | Secciones claras (`.sec-light`) |
| `--ink` | `#151b18` | Texto sobre turquesa y superficies claras |
| `--steel` | `#9aa8b6` | Líneas técnicas, esquinas del hero, hairlines del esquema 2D |

Regla: el fondo por defecto es oscuro (`color-scheme: dark` en `:root`); las secciones de contenido denso (servicios, experiencia, solicitar, preguntas) usan `.sec-light` para legibilidad. El turquesa nunca se usa en superficies grandes, sólo en acciones y estados.

## Tipografía

- **Manrope Variable**: texto y UI (como en v5).
- **Archivo Variable** (`--display`): titulares y etiquetas técnicas (`.h2`, `.hero-title` conserva su propio estilo heredado, `.tx-code`, `.close-title`), con `font-stretch` ligeramente expandido para una voz más "ingeniería automotriz" que Manrope sola.
- Escala fluida con `clamp()`: `--fs-hero`, `--fs-h2`, `--fs-h3`, `--fs-lead`.
- Sin eyebrows en mayúsculas ni números de paso decorativos salvo donde el contenido es realmente una secuencia (pasos de solicitud, etapas de la simulación).

## Espaciado y forma

- `--sec-y: clamp(3rem, 2rem + 3.6vw, 5.75rem)` — bajado respecto a v5 (antes hasta 9.5rem) para eliminar huecos verticales excesivos.
- Esquinas: `--r-sm/md/lg` (8/12/16 px) más un corte diagonal (`--cut`) en el marco de foto del Hero y en el esquema técnico.
- `--wrap: 1240px`, `--gutter` fluido.

## Componentes nuevos o reescritos

| Componente | Archivo | Nota |
|---|---|---|
| Hero | `components/site/Hero.tsx` | **Sin cambios**: es el diseño anterior, conservado a pedido del propietario. |
| Servicios | `components/site/Services.tsx` | Bento compacto (`.sv-grid`) de 9 servicios, foto sólo en 3 de ellos; botón de WhatsApp directo por tarjeta. |
| Tecnología 3D | `components/site/TechnologyExperience.tsx` + `components/three/*` | Ver `docs/TECHNOLOGY_3D.md`. |
| Experiencia (antes Nosotros + Historia) | `components/site/Experience.tsx` | Fusiona estadística, línea de tiempo y razones en una sola sección sin alturas artificiales. |
| Galería | `components/site/Gallery.tsx` | Carrusel horizontal en móvil, grid denso en escritorio. |
| Solicitar | `components/site/Request.tsx` | Pasos + formulario en dos columnas, sin alturas vacías. |
| Ubicación, FAQ, Footer | sin cambios estructurales relevantes, sólo paleta y densidad. |

`ui.tsx` conserva `Reveal`, `SectionHead`, `Logo` (simplificados) y `Marquee` (restaurado para el Hero).

## Botones

`.btn` + `.btn-primary` (turquesa), `.btn-glass` (sobre foto/oscuro), `.btn-outline` (claro), `.btn-link` (texto con flecha, usado por el Hero). Tamaños `.btn-sm`/`.btn-lg`. Alto mínimo 44–54 px.

## Logotipo

Archivo original `public/images/logo/logo-cerrajeria-ovalle.png`, sin redibujar.

## Responsive

- Mobile-first: `.sv-grid`, `.tx`, `.xp-*`, `.gal-grid` parten en una columna y usan `min-width` crecientes (560 / 760–900 / 1024–1180 / 1040 px) para pasar a más columnas.
- `100dvh`/`100svh` en el Hero; `--safe-t/b/l/r` para notch y gestos de iOS; barra inferior fija (`.mbar`) hasta 1024 px, con `--mbar-h` reservado en el footer para que nada quede tapado.
