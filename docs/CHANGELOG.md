# Cambios

## v6 — 10 de noviembre de 2026

Punto de recuperación previo: rama `rediseno/automotive-precision` parte de `main` en el commit `07ed437`; tag `pre-rediseno-automotive-precision`.

### Diseño — "Automotive Precision"
- Paleta oscura por defecto (azul profundo/grafito) con el turquesa del local como único acento de acción; secciones de contenido denso usan una variante clara (`.sec-light`).
- Tipografía: Manrope (texto) + Archivo Variable (titulares y etiquetas técnicas).
- Densidad: separación vertical entre secciones reducida (antes hasta 9.5rem, ahora hasta 5.75rem) y bento compacto de servicios; se eliminaron los huecos verticales grandes de v5.
- **El Hero se conserva exactamente como en v5** (foto de fachada con parallax, logo, marquesina de servicios), a pedido explícito durante la revisión de esta versión.
- Se fusionan "Nosotros" e "Historia" en una sola sección (`Experience.tsx`).

### Nueva experiencia tecnológica 3D
- Reemplaza la llave 3D de v5 por una simulación educativa control remoto ↔ automóvil ↔ Smart Key, con 4 etapas por acción (activación, transmisión, verificación, acción ejecutada) y controles de transporte (iniciar/pausar/paso a paso/reiniciar). Ver `docs/TECHNOLOGY_3D.md`.
- Modelo 3D original (control remoto + Smart Key + automóvil genérico) construido en código con Three.js; sin dependencias de modelos comerciales.
- Fallback sin WebGL: esquema 2D propio (`Schematic.tsx`) con los mismos botones accesibles.

### Técnico
- `app/globals.css` reescrito; estilos del mapa movidos a `app/map.css` (sin cambios de comportamiento).
- Dependencia nueva: `@fontsource-variable/archivo` (tipografía de titulares).
- `components/three/models.ts`, `proceduralKey.ts` y `KeyViewer.tsx` (llave de v5) se retiran; `components/site/KeySection.tsx`, `About.tsx` e `History.tsx` se retiran (sustituidos por `TechnologyExperience.tsx` y `Experience.tsx`).

### Pruebas
- `pnpm typecheck`, `pnpm check`, `pnpm test` (23/23) y `pnpm build` pasan sin errores nuevos. Ver `docs/TEST_REPORT.md`.

## v5.2 — 4 de noviembre de 2026

- Mapa: sólo la ruta más rápida, barra de resultado compacta (el mapa queda visible completo) y botón ⌖ que traza la ruta desde la ubicación cuando aún no hay una.

## v5.1 — 4 de noviembre de 2026

- Mapa: botón rojo "Ruta desde mi ubicación" (un toque) y "Otra dirección".
- Ruta en rojo parpadeante con halo y carrito animado que la recorre hasta la cerrajería.

## v5 — 4 de noviembre de 2026

Punto de recuperación previo: rama `backup/pre-rediseno-v5` (commit `ca6ebbb`, diseño v4).

### Diseño
- Nueva paleta tomada del local (turquesa, verde mostrador, olivo, azul, blanco grisáceo, grafito) como variables CSS; tipografía única Manrope.
- Logotipo original en header, hero y footer (antes se usaba un texto en su lugar).
- Hero con la fotografía real de la fachada, parallax y título "Cerrajería Automotriz en Mazatlán".
- Nuevo orden: Hero → Llave 3D → Servicios → Nosotros → Galería → Historia → Cómo solicitar → Ubicación → Preguntas → Contacto.

### Funciones nuevas
- Llave tipo navaja 3D interactiva (Three.js), modelada según las fotos de referencia del negocio: cinco controles que explican servicios y navaja que se abre; sección fijada con recorrido por scroll.
- Galería "Nuestro trabajo habla por nosotros" con 12 fotos reales del Facebook oficial, filtros y visor.
- Consulta por WhatsApp (669 121 1298, verificado en el botón del Facebook oficial) con mensaje prellenado por servicio, marca, modelo y año.
- Mapa con rutas reales por calles, alternativas, indicaciones, búsqueda de origen y manejo de errores. **Se eliminó la línea recta** que mostraba la versión anterior.
- Barra inferior móvil: Llamar · WhatsApp · Cómo llegar.

### Contenido
- Se conservan los 9 servicios, las 10 preguntas frecuentes, la historia (1967–1968 / 3 de enero de 1980), teléfonos y horario.
- Los 4 pasos de solicitud se ajustaron al nuevo flujo.
- Dirección completada con "esq. División del Norte" (dato del Facebook oficial).

### SEO
- Título y descripción enfocados en "Cerrajería automotriz en Mazatlán, Sinaloa"; palabras clave locales.
- Open Graph con la foto de la fachada; JSON-LD `Locksmith` con coordenadas, fecha de fundación, servicios y redes sociales verificadas.

### Técnico
- `app/api/route`, `app/api/geocode`, `lib/routing/*`, `lib/contact.ts`.
- Dependencias: `three`, `@types/three`, `@fontsource-variable/manrope`; se retiraron Sora y JetBrains Mono.
- Pruebas nuevas: `tests/routing.test.ts`.
- Se eliminó `automotive-storefront.*` (imagen con teléfonos incorrectos).
