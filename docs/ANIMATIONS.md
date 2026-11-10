# Animaciones y 3D

## Librerías

| Necesidad | Solución | Motivo |
|---|---|---|
| Animaciones de interfaz y scroll | **Motion** (`motion/react`, ya estaba en el proyecto) | Cubre reveal, parallax, secciones fijadas, layout y transiciones. Instalar GSAP/ScrollTrigger duplicaría la misma función. |
| 3D | **Three.js** (carga dinámica) | El proyecto no usa React Three Fiber; Three.js directo pesa menos y se carga sólo cuando la sección se acerca. |
| Scroll suave | Nativo (`scroll-behavior: smooth`) | Lenis no aportaba lo suficiente y puede interferir con el mapa y el teclado. |
| Bucles decorativos | CSS (`@keyframes`) | Sin costo de JavaScript. |

Todo se envuelve en `<MotionConfig reducedMotion="user">` y el CSS desactiva animaciones con `prefers-reduced-motion: reduce`. Ninguna animación deja contenido oculto: los elementos parten de `opacity: 0` sólo hasta entrar en pantalla y el texto real existe siempre en el DOM (los títulos animados llevan `aria-label` con la frase completa).

## Catálogo

| Sección | Efecto |
|---|---|
| Progreso | Barra superior con `useScroll` + `useSpring`. |
| Header | Transparente sobre el hero, vidrio azul al desplazarse, se oculta al bajar y reaparece al subir; punto animado (`layoutId`) en la sección activa. |
| Menú móvil | Revelado circular con `clip-path` y enlaces escalonados. |
| Hero | **Sin cambios respecto a v5**: foto real con parallax y zoom ligado al scroll; velo que oscurece al salir; logo con desenfoque de entrada y brillo; título palabra por palabra desde máscara; botones escalonados; marquesina de servicios. |
| Tecnología 3D | Ver `docs/TECHNOLOGY_3D.md`: simulación educativa con su propia coreografía basada en tiempo (no en scroll), transporte manual (iniciar/pausar/paso/reiniciar). |
| Servicios | Tarjetas compactas con foto en 3 de 9 servicios, aparición escalonada y botón de WhatsApp independiente por tarjeta. |
| Experiencia | Fusiona estadística, fotos con parallax discreto y línea de tiempo en una sola sección densa (sin la altura extra de la v5 dividida en dos secciones). |
| Galería | Revelado por fundido, filtros con píldora animada, reacomodo con `layout`, visor con transición y gestos de deslizamiento. |
| Solicitar | Pasos que se marcan conforme se completa el formulario. |
| FAQ | Acordeón con transición de altura y giro del ícono. |
| Cierre | Título palabra por palabra y tarjetas de contacto elevadas al pasar el cursor. |

## Rendimiento

- `useScroll`/`useTransform` trabajan fuera del render de React (valores de movimiento), sin listeners de scroll manuales salvo el del header, que usa `requestAnimationFrame` y `passive`.
- Sólo se animan `transform`, `opacity`, `filter` y `clip-path`.
- En móvil la sección de la llave no se fija y no hay parallax de cursor.

## Modelos 3D (v6)

La llave tipo navaja procedural de v5 fue reemplazada por la experiencia tecnológica de `components/three/` (control remoto + automóvil + simulación educativa). Ver `docs/TECHNOLOGY_3D.md` para la arquitectura completa, las dos modalidades (control remoto / Smart Key) y las decisiones de rendimiento. Lo que sigue documenta el sistema anterior, mantenido aquí como referencia histórica del enfoque de modelos 3D del proyecto.

### Registro histórico (v5)

`components/three/`:

- `models.ts` — registro de modelos y de los cuatro puntos interactivos (botones ↔ servicios).
- `proceduralKey.ts` — llave tipo navaja modelada a partir de las fotos de referencia que envió el negocio (frente y reverso): carcasa negra de dos piezas con línea de unión, panel de goma con tres botones (cerrar, cajuela, abrir; íconos dibujados en canvas), botón rojo de alarma en el costado (el único visible por detrás), botón cromado que libera la navaja, LED, argolla cromada y navaja con corte láser que se abre con un resorte animado. **Es una representación ilustrativa**; no reproduce una marca concreta.
- Puntos interactivos: Cerrar → programación de llaves con chip · Cajuela → reparación · Abrir → programación de controles · Alarma (rojo) → apertura de vehículos · Botón cromado/navaja → duplicado y fabricación.
- `KeyViewer.tsx` — visor:
  - Se crea al acercarse a la pantalla (`IntersectionObserver`, margen 300 px) y sólo renderiza mientras es visible.
  - `devicePixelRatio` limitado a 1.5 (táctil) / 1.75, `powerPreference: "low-power"`, una sola escena.
  - Iluminación: entorno `RoomEnvironment` (reflejos), luz principal con sombras suaves, luz turquesa de contorno y relleno olivo; sombra de contacto con textura radial.
  - Interacción: arrastre (ratón y táctil; `touch-action: pan-y` para no bloquear el scroll vertical), clic en botones (raycasting) con hundimiento del botón y destello del LED, botones de acercar/alejar/restablecer, giro ligado al scroll y giro lento en reposo.
  - Libera geometrías, materiales, texturas y el contexto WebGL al desmontar.
  - Sin WebGL2 (o si falla la carga) muestra `llave-navaja-3d.webp` (render estático del mismo modelo); los botones accesibles (pestañas) funcionan igual.

### Agregar un modelo propio

1. Exportar a **GLB** (Draco o Meshopt), texturas ≤ 2048 px, idealmente < 2 MB. FBX u OBJ se convierten primero a GLB (Blender › Exportar glTF 2.0).
2. Nombrar las mallas de los botones con `lock`, `unlock`, `trunk`, `panic` y `blade` para que sean interactivas.
3. Copiar el archivo a `public/models/` y registrar en `models.ts`:
   ```ts
   flipKey: { id: "flipKey", label: "Llave navaja", kind: "gltf", url: "/models/flip-key.glb" },
   ```
4. Usar `<KeyViewer modelId="flipKey" … />`. El visor centra y escala el modelo automáticamente.
