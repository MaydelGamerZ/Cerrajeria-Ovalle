# Reporte de pruebas — v5 (4 de noviembre de 2026)

## Automatizadas

| Prueba | Resultado |
|---|---|
| `pnpm typecheck` (TypeScript) | ✅ sin errores |
| `pnpm check` (Biome: formato, lint y accesibilidad) | ✅ sin errores |
| `pnpm test` (Vitest, 23 pruebas) | ✅ 23/23 |
| `pnpm build` (Next.js 15.5) | ✅ página estática + 2 rutas de API |

Pruebas nuevas en `tests/routing.test.ts`: normalización de rutas OSRM (geometría con vértices intermedios, instrucciones en español, distancia y tiempo del proveedor), error explícito cuando el proveedor falla (sin línea recta), rechazo de geometrías inválidas, límite de zona de origen, glorietas, y mensaje/enlace de WhatsApp.

## Rutas en producción (www.cerrajeria-ovalle.online, OSRM FOSSGIS)

Destino en todos los casos: `-106.430867, 23.248284`, sobre Calle Francisco Solís (7.8 m del marcador del local).

| Origen | Distancia por calles | Línea recta inicio–fin | Tiempo | Vértices | Alternativas |
|---|---|---|---|---|---|
| Av. Insurgentes / Hernández Cuadras | 3.28 km | — | 7 min | 78 | 2 |
| Plazuela Machado | 6.75 km | 5.62 km | 12 min | 176 | 1 |
| Zona Dorada | 3.05 km | 2.13 km | 6 min | 90 | 1 |
| Gran Plaza | 2.94 km | 1.82 km | 8 min | 83 | 2 |
| Aeropuerto de Mazatlán | 33.02 km | 19.01 km | 30 min | 457 | 2 |
| Ciudad de México | — | — | — | — | 422: fuera de zona, se sugiere Google Maps |

La distancia por calles siempre supera la distancia en línea recta y las geometrías tienen decenas o cientos de vértices: el recorrido sigue la red vial. Distancia y tiempo provienen del motor de rutas.

Flujo en la interfaz (navegador real, producción): "Cómo llegar" → búsqueda "Plazuela Machado" → resultado "Plazuela Machado · Centro, Mazatlán" → panel con 12 min / 6.8 km, "vía Avenida Ejército Mexicano y Calle 5 de Mayo" e indicaciones paso a paso (15 pasos, p. ej. "Sal por Calle Heriberto Frías", "Gira a la derecha por Calle General Ángel Flores").

Búsqueda (`/api/geocode`): "Plazuela Machado" devuelve resultados dentro de Mazatlán vía Photon.

## Visuales (Chrome headless con WebGL por software)

- Escritorio 1440×900 y móvil 390×844: hero, llave 3D, servicios, nosotros, galería, historia, solicitud, ubicación, FAQ y cierre revisados en capturas.
- Llave 3D: renderiza, las pestañas cambian el botón activo, "Navaja" abre la navaja con animación, "Alarma" gira la llave para mostrar el botón rojo lateral. Sin errores de JavaScript.
- Corrección aplicada tras la prueba en producción: el lienzo del mapa quedaba en 300 px de alto porque `maplibre-gl.css` sobrescribía la posición; se fijó con CSS.

## Lighthouse (servidor local, sin acceso a teselas externas)

| | Rendimiento | Accesibilidad | Buenas prácticas | SEO |
|---|---|---|---|---|
| Móvil (simulado) | 61 | 100 | 96 | 100 |
| Escritorio | 65 | 100 | 96 | 100 |

CLS 0 · FCP 1.6 s (móvil). El LCP simulado (≈7 s) y el TBT se ven afectados porque el entorno de prueba no tiene GPU (WebGL por software) y el CDN de imágenes de Vercel no participa. Mejoras aplicadas: el logo del hero ya no se anima desde opacidad 0, el visor 3D se inicia en tiempo ocioso sólo al acercarse, mapa y 3D se cargan en fragmentos aparte. **Pendiente**: medir en PageSpeed Insights sobre el dominio real.

## No verificado / pendiente

- Geolocalización con permiso real en iPhone y Android (el flujo de permiso y su rechazo están implementados; la prueba se hizo con búsqueda por dirección).
- Prueba física en dispositivos iPhone/Android (se probó con emulación de viewport y táctil).
- Apertura real de WhatsApp en móvil (se verificó el enlace `wa.me/526691211298` y el texto prellenado).
- Vista previa protegida de Vercel: el acceso del conector no fue aprobado, por lo que la verificación se hizo directamente en producción.
