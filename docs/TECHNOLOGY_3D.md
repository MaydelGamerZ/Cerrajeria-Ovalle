# Experiencia tecnológica 3D — control ↔ automóvil

Sección distintiva de la v6 (`#tecnologia`): un control remoto (o Smart Key) y un automóvil genéricos en 3D, con una simulación educativa de cómo viaja la señal, se verifica y el vehículo ejecuta la acción. Es conceptual e ilustrativa; no controla ningún vehículo real y no reproduce ningún mecanismo real de interceptación, reproducción o clonación de señales.

## Arquitectura (`components/three/`)

| Archivo | Responsabilidad |
|---|---|
| `simulationStates.ts` | Máquina de estados pura (sin Three.js/React): modos (`remote`/`smart`), acciones, 4 etapas por acción, textos públicos, estado del vehículo. Reducer `reduce(state, event)` con eventos `PRESS/START/PAUSE/RESUME/NEXT/PREV/RESET/SET_MODE/STAGE_ELAPSED`. Se puede testear sin DOM. |
| `SimulationTimeline.ts` | Traduce `(estado, tiempo en la etapa)` → qué debe verse (cámara, niveles de señal, nodos resaltados, pulsos, etiquetas). Función pura; pausar/retroceder/repetir nunca deja efectos a medias porque todo se deriva del tiempo actual, no se acumula. |
| `RemoteControllerModel.ts` | Construye el control remoto y la Smart Key (geometría procedural: carcasa de dos piezas con unión, aro cromado, botones individuales con ícono grabado en canvas, LED, reverso con tapa de batería). |
| `VehicleModel.ts` | Construye el automóvil (superficie continua por secciones transversales, pasos de rueda, puerta y cajuela articuladas) y la capa técnica (antena, receptor, BCM, actuadores, pestillo, ECU, inmovilizador, tablero) que se revela en "rayos X". |
| `SignalEffects.ts` | Ondas de radio, corriente de partículas, pulsos de proximidad y destellos de cableado; todas son funciones de `(fase, nivel)`, sin estado propio. |
| `SceneCamera.ts` | Encuadres por esfera (centro + radio + dirección): la distancia se calcula con el FOV más estrecho, así ningún encuadre recorta el modelo sea cual sea la proporción del lienzo. |
| `RemoteScene.ts` | Orquesta un único `WebGLRenderer`, el bucle de render, arrastre/zoom/clic por rayos, calidad adaptativa y la liberación completa de recursos (`Disposer`). |
| `RemoteExperience.tsx` | Puente React ↔ escena; controles de zoom/girar/reset accesibles. |
| `Schematic.tsx` | Esquema 2D original (SVG) que se muestra mientras carga el 3D y sustituye por completo al 3D si WebGL no está disponible. |
| `sceneKit.ts` | Utilidades compartidas (texturas de grano/destello, interpolación, `isModestDevice`, `webglAvailable`). |

`components/site/TechnologyExperience.tsx` es el componente de página: selector de modo, panel de etapas, transporte (iniciar/pausar/paso a paso/reiniciar), lectura del estado del vehículo y el enlace a servicios relacionados.

## Modo 1 — Control remoto

Botones: Abrir, Cerrar, Cajuela, Alarma, Encendido remoto (marcado como "sólo en vehículos compatibles y equipados para ello"). Cuatro etapas por acción:

1. **Activación del control** — el botón se hunde, el LED se enciende.
2. **Transmisión inalámbrica** — ondas de radio viajan del control al vehículo. Se menciona 433/434 MHz como referencia de algunos sistemas, aclarando que frecuencia y protocolo dependen del fabricante.
3. **Verificación electrónica** — antena → módulo de recepción → BCM; un anillo abstracto (ámbar → turquesa) representa la validación, mencionando códigos variables/criptografía como ejemplos, sin implementarlos.
4. **Acción ejecutada** — actuadores, pestillo, luces, ECU o inmovilizador según el botón; estado final leído en `vehicleReadout()`.

## Modo 2 — Smart Key

Selector `CONTROL REMOTO | SMART KEY`. Secuencia distinta (no reutiliza la del control):

1. **Proximidad** — la llave se acerca; zona de detección en el piso.
2. **Intercambio de información** — dos trayectorias de pulso entre llave y vehículo.
3. **Autenticación** — validación electrónica, "llave reconocida".
4. **Acceso o arranque** — Desbloquear, Entrar al automóvil o presionar START/STOP (con pasos visibles del encendido: botón → verificación → inmovilizador → ECU → tablero → motor).

Encendido remoto es una acción independiente, con su propio aviso de disponibilidad condicionada; nunca se afirma que todo control o vehículo lo admite.

## Calidad y rendimiento

- Carga diferida: Three.js y la escena sólo se importan cuando `#tecnologia` se acerca al viewport (`IntersectionObserver`, margen 500 px) y `RemoteExperience` se monta con `next/dynamic` (`ssr:false`).
- Un único canvas/`WebGLRenderer`; se pausa (no se desmonta) fuera del viewport mediante `IntersectionObserver` + `visibilitychange`, y reanuda al volver a quedar visible.
- `devicePixelRatio` limitado (1.5–2 según el dispositivo) y degradación progresiva en tiempo real: si el frame promedio supera ~33 ms sostenido, primero baja la resolución y, si no basta, desactiva sombras — sin tocar la lógica de la simulación.
- Animaciones basadas en tiempo transcurrido (no en frames), por lo que pausar/reanudar/retroceder es exacto.
- Liberación completa en `dispose()`: geometrías, materiales, texturas, el contexto WebGL (`forceContextLoss`) y los listeners de puntero/teclado/redimensionado/visibilidad.
- Fallback sin WebGL2 (o si el contexto se pierde): `Schematic.tsx` sustituye por completo al 3D, con los mismos botones accesibles y el mismo estado del vehículo; nunca se muestra una pantalla vacía ni se bloquea el resto del sitio.

## Accesibilidad

- Cada botón del control tiene un botón HTML equivalente en `.tx-buttons` (no sólo el objeto 3D clicable).
- Transporte (iniciar/pausar/paso anterior/siguiente/reiniciar) totalmente operable por teclado.
- `aria-live="polite"` anuncia la etapa activa y el resultado final.
- `prefers-reduced-motion`: la demostración avanza etapa por etapa bajo control manual en vez de animarse sola; la escena 3D omite el giro en reposo y las transiciones de cámara se aplican sin interpolar (salto directo).

## Limitaciones conocidas

- El automóvil y el control son genéricos e ilustrativos; no representan un fabricante ni modelo real.
- La "verificación de seguridad" es un símbolo abstracto (anillo + color), no una implementación de ningún protocolo real.
- No se ha probado en dispositivos físicos iPhone/Android; las pruebas táctiles se hicieron con emulación de viewport y puntero en el navegador.
