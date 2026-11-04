# Mapa y rutas

## Arquitectura

```
Navegador ──► LiveMap (MapLibre GL + teselas OpenFreeMap)   ← dibuja el mapa
    │
    ├── /api/route?from=lat,lng   ──► openrouteservice (si hay ORS_API_KEY)
    │                              └► OSRM (OSRM_BASE_URL, por defecto routing.openstreetmap.de)
    └── /api/geocode?q=texto      ──► openrouteservice geocode (si hay clave)
                                   └► Photon (komoot) → Nominatim (OSM)
```

MapLibre sólo dibuja. La geometría de la ruta **siempre** viene de un motor de enrutamiento sobre la red vial de OpenStreetMap. El código no tiene ninguna ruta de respaldo en línea recta: si los proveedores fallan, `/api/route` responde 502 y la interfaz muestra el error, "Reintentar" y "Abrir navegación en Google Maps".

Las llamadas pasan por rutas del servidor de Next.js (`app/api/route`, `app/api/geocode`, lógica en `lib/routing/`) para:

- proteger la clave de openrouteservice (nunca llega al navegador),
- cambiar de proveedor sin tocar el cliente,
- cachear en el CDN de Vercel (`s-maxage=600` rutas, 1 día búsquedas),
- redondear el origen a 4 decimales (~11 m) por privacidad y caché,
- rechazar orígenes fuera del sur de Sinaloa (`ORIGIN_AREA`).

## Flujo del visitante

Atajo: el botón rojo **"Ruta desde mi ubicación"** y el botón ⌖ de los controles del mapa (en rojo mientras no hay ruta) piden el permiso de ubicación y trazan la ruta en un solo toque. Con una ruta activa, ⌖ vuelve a encuadrarla. "Otra dirección" abre el panel de búsqueda.

Sólo se muestra la **ruta más rápida** (menor tiempo entre las que entrega el proveedor). El resultado aparece en una barra compacta en la parte inferior (tiempo, distancia, indicaciones, Google Maps y quitar ruta), de modo que el mapa queda visible completo; las indicaciones se despliegan sólo si se piden.

La ruta se dibuja en **rojo parpadeante** (con halo) y un **carrito** la recorre del origen a la cerrajería, orientado según la calle, se detiene en la puerta y vuelve a empezar (6–16 s según la distancia). Con "reducir movimiento" activado la línea queda fija y el carrito espera en el origen. La animación se detiene al cerrar el panel, cambiar de origen o salir de la página.

1. "Cómo llegar" (en el mapa, la barra móvil o el footer) abre el panel.
2. Elige **Usar mi ubicación actual** (el permiso de geolocalización se pide sólo en ese momento) o escribe una dirección/lugar de Mazatlán.
3. Se calcula la ruta y se dibuja por las calles en rojo con borde; las alternativas aparecen en verde mostrador y se pueden elegir.
4. El panel muestra tiempo estimado, distancia por calles, calles principales, indicaciones paso a paso (cada paso centra el mapa en esa maniobra) y "Abrir navegación en Google Maps" con origen y destino.
5. El mapa ajusta el encuadre a la ruta (dejando libre el área del panel) y el botón ⌖ vuelve a encuadrarla.

Sin permiso de ubicación: se explica y se ofrece la búsqueda por dirección. Nunca se inventa la ubicación.

El tiempo es el que calcula el motor **sin tráfico en tiempo real**; la interfaz lo indica.

## Controles conservados y mejorados

Acercar, alejar, vista 3D/2D (inclinación), norte, centrar en la cerrajería, ver ruta completa; vuelo de entrada, edificios que se elevan y órbita lenta (se detienen al interactuar). Gestos cooperativos en táctil (un dedo desplaza la página, dos mueven el mapa) y rueda del ratón activa sólo después de hacer clic en el mapa.

## Coordenadas del local

`data/businesses.ts`: `23.248333, -106.430812` (sin cambios). Verificación: OSRM ubica el destino a 7.8 m sobre "Calle Francisco Solís"; el Facebook oficial indica "Av Francisco Solís Esq. con División del Norte, 82127".

## Variables de entorno

| Variable | Obligatoria | Descripción |
|---|---|---|
| `ORS_API_KEY` | Recomendada para producción | Clave gratuita de <https://openrouteservice.org/dev/#/signup> (2 000 rutas/día, 1 000 búsquedas/día). Activa rutas alternativas con instrucciones nativas en español. Configurar en Vercel › Settings › Environment Variables (Production y Preview). **No** usar prefijo `NEXT_PUBLIC_`. |
| `OSRM_BASE_URL` | No | Motor OSRM propio o de un proveedor. Por defecto `https://routing.openstreetmap.de/routed-car`. |

## Limitaciones y política de uso

- Sin `ORS_API_KEY` se usa el servidor OSRM de FOSSGIS (el de openstreetmap.org) y Photon/Nominatim públicos. Son gratuitos y estables, pero **no tienen garantía de servicio** y piden uso moderado; para un sitio local con pocas consultas diarias es razonable, y la caché del CDN reduce aún más las llamadas. Para garantía, configurar `ORS_API_KEY` u `OSRM_BASE_URL` con un servidor propio.
- No hay tráfico en vivo.
- Viajes desde fuera de la región: se sugiere Google Maps.

## Atribuciones

Se muestran en el control de atribución del mapa (© OpenStreetMap, OpenFreeMap), en el panel de la ruta (proveedor de rutas) y en el footer.
