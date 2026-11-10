# Inventario multimedia

Revisión: 4 de noviembre de 2026. **No se usan videos** (decisión del propietario del sitio).

## Logotipos

| Archivo | Origen | Uso | Estado |
|---|---|---|---|
| `public/images/logo/logo-cerrajeria-ovalle.png` (1010×577, PNG con transparencia) | Logotipo original ya existente en el proyecto | Header, hero, footer, JSON-LD | Original, sin modificar |
| `public/favicon-*.png`, `favicon.ico`, `apple-touch-icon.png` | Existentes | Íconos | Sin cambios |

## Fotografías

Origen de las fotos `fb-*`: álbum público de la página oficial de Facebook
<https://www.facebook.com/profile.php?id=100057527346774&sk=photos> (Cerrajeria Ovalle Automotriz Mazatlan). Se seleccionaron 12 de ~110 fotos públicas. Se copiaron como recursos locales (no se enlazan URLs temporales de Facebook), con corrección leve de contraste/saturación, recorte de bordes y conversión a WebP. No se alteraron llaves, vehículos ni instalaciones.

Autorización: material publicado por el propio negocio en su página; el propietario del sitio solicitó usarlo. Las fotos muestran vehículos de clientes con logotipos de marca visibles; no aparecen rostros identificables ni placas legibles en primer plano. Si algún cliente pide retirar una foto, basta con quitar su entrada de `data/gallery.ts`.

| Archivo | fbid de Facebook | Contenido | Categoría |
|---|---|---|---|
| `business/fachada-principal.webp` (+ `-og.jpg`) | — (proporcionada por el propietario en el chat) | Fachada actual completa; recortada para excluir un anuncio de campaña política ajeno al negocio | Hero / Open Graph |
| `business/fachada.webp` | existente | Fachada vertical | Ubicación |
| `business/smart-key.webp` | existente | Llave inteligente recortada | No usada en v5 (se conserva) |
| `business/llave-navaja-3d.webp` | Render del modelo 3D procedural | Llave tipo navaja | Alternativa estática del visor 3D |
| `business/automotive-key.{jpg,webp,avif}` | existente | Llave entregada con llavero del negocio | No usada en v5 (se conserva) |
| `gallery/fb-local-acceso.webp` | 2012924472216524 | Entrada del local con auto y exhibidor de llaves | Instalaciones |
| `gallery/fb-local-muro.webp` | 584899553437618 | Muro verde con nombre y teléfonos | Instalaciones |
| `gallery/fb-llave-vw-navaja.webp` | 1959088214266817 | Llave navaja con control | Llaves |
| `gallery/fb-llave-mercedes-c280.webp` | 1888181148024191 | Llave inteligente sobre emblema | Llaves |
| `gallery/fb-llave-dodge.webp` | 1908341312674841 | Llave con chip y control | Llaves |
| `gallery/fb-llave-renault.webp` | 2012924242216547 | Llave original y nueva | Llaves |
| `gallery/fb-llave-fiat.webp` | 1994549770720661 | Llave con chip | Llaves |
| `gallery/fb-controles-ford.webp` | 1863307667178206 | Llaves con control integrado | Controles |
| `gallery/fb-llaves-honda.webp` | 1763202493855391 | Llaves de presencia | Controles |
| `gallery/fb-llaves-presencia-mercedes.webp` | 558738996053674 | Par de llaves de presencia (baja resolución, 673 px) | Controles |
| `gallery/fb-programacion-modulo.webp` | 1787252924783681 | Módulo conectado a programador | Programación y equipos |
| `gallery/fb-modulo-electronico.webp` | 1754018838107090 | Tarjeta de módulo electrónico | Programación y equipos |

Enlace de cada foto: `https://www.facebook.com/photo.php?fbid=<fbid>`.

### Eliminados

- `automotive-storefront.*`: mostraba teléfonos distintos a los reales en la pared (669 981 1258 / 669 424 8782) y un taxi alterado; no coincide con la foto auténtica del local. Se reemplazó por `fachada-principal.webp`.
- No se usa la foto de la fachada naranja que existía en versiones anteriores: **no corresponde a este negocio**.

### Resolución

Las fotos de Facebook se obtuvieron a ~800–1200 px de lado mayor, suficiente para la galería (máximo ~600 px CSS). Para mejor nitidez en pantallas retina pueden reemplazarse por los originales del teléfono con el mismo nombre de archivo.

## Modelos 3D

| Modelo | Origen | Estado |
|---|---|---|
| Control remoto, Smart Key y automóvil genérico (v6) | Generados en código (`components/three/RemoteControllerModel.ts`, `VehicleModel.ts`) | Ilustrativos, sin marca; ver `docs/TECHNOLOGY_3D.md` |
| Llave tipo navaja procedural (v5, retirada) | `components/three/proceduralKey.ts` (eliminado en v6) | Histórico |

## Pendientes

- Originales en alta resolución de las fotos seleccionadas (opcional).
- Modelos GLB propios si se desean (ver `docs/ANIMATIONS.md`).
- Reseñas verificables: la página de Facebook indica "Aún sin calificación (0 opiniones)"; no se agregaron testimonios.
