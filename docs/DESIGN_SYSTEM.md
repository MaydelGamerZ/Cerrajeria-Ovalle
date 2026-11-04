# Sistema de diseño — Cerrajería Ovalle Automotriz (v5)

La identidad parte de los colores reales del local: el muro verde de la fachada, el mostrador, los letreros azules y las paredes blancas. Todos los valores viven como variables CSS en `app/globals.css` (`:root`).

## Paleta oficial

| Token | HEX | Uso |
|---|---|---|
| `--turq` | `#06BD92` | Color protagonista: botones principales, ruta del mapa, acentos, indicadores activos |
| `--counter` | `#7DA27A` | Verde del mostrador: numeración, degradados secundarios, rutas alternativas |
| `--olive` | `#B8B35D` | Amarillo olivo, con moderación: estado "cerrado", origen del mapa, lema final |
| `--navy` | `#10315A` | Títulos, header al desplazarse, secciones profundas |
| `--paper` | `#DDDEE1` | Fondo de la sección Historia y superficies |
| `--ink` | `#151B18` | Texto principal, galería y footer |

Derivados: `--turq-strong #04A07B` (texto turquesa sobre fondo claro), `--turq-soft #CDF3E8` (fondos de íconos), `--navy-deep #0A2140`, `--paper-2/3` (blancos fríos).

### Reglas

- El turquesa es el color de acción. **Sobre turquesa el texto es grafito** (`--ink`), nunca blanco: el blanco no alcanza contraste suficiente.
- Texto turquesa sobre fondo claro usa `--turq-strong`.
- Ritmo de secciones: oscuro (hero, llave 3D) → claro (servicios, nosotros) → grafito (galería) → gris (historia) → claro (solicitar) → azul (ubicación) → blanco (FAQ) → azul con degradado (cierre) → grafito (footer).
- El olivo nunca se usa en botones ni en grandes superficies.

## Tipografía

- Una sola familia: **Manrope Variable** (`@fontsource-variable/manrope`, autoalojada, sin peticiones a Google Fonts).
- Títulos 800, interletrado negativo (−0.035 a −0.045 em); texto 400–600.
- Escala fluida con `clamp()`: `--fs-hero`, `--fs-h2`, `--fs-h3`, `--fs-lead`.
- Etiquetas de sección (`.label`): 0.78 rem, mayúsculas, interletrado 0.16 em y una línea turquesa.

## Espaciado y forma

- Contenedor `--wrap: 1240px` con `--gutter` fluido.
- Separación vertical de secciones `--sec-y` (5 → 9.5 rem).
- Radios: `--r-sm 12`, `--r-md 18`, `--r-lg 28`, `--r-xl 40` px.
- Sombras: `--shadow-1` (tarjetas) y `--shadow-2` (elementos elevados), teñidas de azul.
- Curva de animación global `--ease: cubic-bezier(0.16, 1, 0.3, 1)`.

## Componentes

| Componente | Archivo |
|---|---|
| Header + menú móvil | `components/site/Header.tsx` |
| Hero | `components/site/Hero.tsx` |
| Llave 3D | `components/site/KeySection.tsx`, `components/three/*` |
| Tarjetas y panel de servicio | `components/site/Services.tsx` |
| Nosotros / estadísticas | `components/site/About.tsx` |
| Galería + visor | `components/site/Gallery.tsx` |
| Línea de tiempo | `components/site/History.tsx` |
| Solicitud por WhatsApp | `components/site/Request.tsx` |
| Mapa y rutas | `components/map/LiveMap.tsx`, `components/site/Location.tsx` |
| FAQ | `components/site/Faq.tsx` |
| Cierre, footer, barra móvil, progreso | `components/site/Footer.tsx` |
| Utilidades (`Reveal`, `Words`, `CountUp`, `Marquee`, `SectionHead`, `Logo`) | `components/site/ui.tsx` |

Botones: `.btn` + `.btn-primary` (turquesa), `.btn-glass` (sobre foto/oscuro), `.btn-outline` (azul), `.btn-link`; tamaños `.btn-sm` y `.btn-lg`. Altura mínima táctil de 42–56 px.

## Logotipo

Se usa el archivo original `public/images/logo/logo-cerrajeria-ovalle.png` mediante `<Logo />`. No se redibuja ni se sustituye por texto. Sólo se le aplican sombra, brillo de entrada y tamaño responsivo.

## Móvil e iPhone

- `viewport-fit=cover` y variables `--safe-t` / `--safe-b` para el notch y la barra de inicio.
- `100dvh` en el hero para evitar saltos con la barra de Safari.
- Campos con `font-size: 16px` para que iOS no haga zoom al escribir.
- Barra inferior fija (Llamar · WhatsApp · Cómo llegar) hasta 1100 px de ancho; el footer reserva su espacio.
