# Reporte de pruebas — v6 "Automotive Precision" (10 de noviembre de 2026)

## Automatizadas

| Prueba | Resultado |
|---|---|
| `pnpm typecheck` (TypeScript) | ✅ sin errores |
| `pnpm check` (Biome: formato, lint y accesibilidad) | ✅ sin errores en los archivos tocados por este rediseño |
| `pnpm test` (Vitest, 23 pruebas) | ✅ 23/23 |
| `pnpm build` (Next.js 15.5) | ✅ página estática + 2 rutas de API |

`pnpm check` reporta ~50–70 errores de formato (fin de línea CRLF) en archivos que **no** se tocaron en este rediseño (`biome.json`, `tsconfig.json`, `app/api/geocode/route.ts`, `tests/*.ts`, etc.). Se confirmó con `git stash` que ese mismo conjunto de errores ya existía en el commit base `07ed437` antes de cualquier cambio de esta sesión (70 errores en el baseline vs. las ~50–65 restantes ahora, todas en archivos ajenos a este trabajo); es un problema de configuración de `core.autocrlf` en este equipo Windows, no algo introducido aquí.

## Visuales (navegador real, Chrome vía Claude Code)

- **Escritorio** (≈800–970 px de ancho en el panel de previsualización): Hero (sin cambios, restaurado a pedido), servicios, tecnología 3D, experiencia, galería, solicitar, ubicación, FAQ y cierre revisados con capturas; sin overflow horizontal (`scrollWidth` ≈ `innerWidth`).
- **Móvil** (375×812, emulación): Hero completo sin recortes, botones y barra inferior visibles, sin overflow horizontal; sección de tecnología 3D con el esquema 2D de carga y luego el modelo 3D interactivo (control + automóvil) renderizando correctamente; footer y barra de contacto rápido sin solaparse.
- Simulación 3D: se verificó que el canvas carga (`WebGL2` disponible), los botones táctiles/accesibles responden, el panel de etapas (4 pasos) y la lectura de estado del vehículo se actualizan.
- Consola del navegador: sin errores de la aplicación en una carga limpia (los únicos errores observados durante la edición en vivo fueron artefactos transitorios de Hot Module Replacement de Next.js, no presentes tras una recarga completa ni en el build de producción).

## No verificado / pendiente

- Prueba física en dispositivos iPhone/Android (sólo emulación de viewport y puntero en el navegador).
- Lighthouse / PageSpeed Insights sobre el dominio real con esta versión.
- Geolocalización con permiso real (sin cambios respecto a v5; no se tocó `LiveMap.tsx` ni `lib/routing/`).
- Apertura real de WhatsApp en un teléfono físico (sin cambios respecto a v5).
