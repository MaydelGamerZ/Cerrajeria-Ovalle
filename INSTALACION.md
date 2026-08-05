# Instalación y ejecución

Esta guía explica cómo preparar y ejecutar este proyecto de Next.js en otra computadora.

## Requisitos previos

- Node.js en una versión compatible con Next.js 15 (se recomienda una versión LTS vigente).
- npm, incluido con Node.js.
- Git, para clonar el repositorio.

Verificá las instalaciones:

```bash
node --version
npm --version
git --version
```

## Clonar el repositorio

Desde la carpeta donde quieras guardar el proyecto, ejecutá:

```bash
git clone https://github.com/MaydelGamerZ/Cerrajeria-Ovalle.git
cd Cerrajeria-Ovalle
```

No publiques tokens ni credenciales dentro de la URL o de los archivos del proyecto.

## Instalar dependencias

En la raíz del repositorio, instalá exactamente las versiones registradas en `package-lock.json`:

```bash
npm ci
```

El proyecto usa Next.js, React, TypeScript, Tailwind CSS, Lucide React y Biome. Si necesitás actualizar dependencias intencionalmente, usá `npm install` y revisá los cambios en `package-lock.json`.

## Variables de entorno

La ejecución local no requiere variables de entorno. La URL pública de SEO se encuentra actualmente definida en `lib/constants.ts` mediante la constante `SITE_URL`.

Para cambiar el dominio público utilizado por el SEO, actualizá `SITE_URL` en `lib/constants.ts`. En el futuro, si se implementa una configuración basada en variables de entorno, esta guía deberá actualizarse para reflejarla.

No agregues secretos reales, tokens ni contraseñas al repositorio. En este momento no se requieren otras credenciales para ejecutar la aplicación.

## Ejecutar en desarrollo

```bash
npm run dev
```

Abrí `http://localhost:3000` en el navegador. Para detener el servidor, presioná `Ctrl+C` en la terminal.

## Verificación disponible

Ejecutá estos comandos desde la raíz del proyecto:

```bash
npm run check
npm run typecheck
git diff --check
```

- `npm run check` ejecuta las comprobaciones de Biome.
- `npm run typecheck` verifica TypeScript sin emitir archivos.
- `git diff --check` detecta espacios en blanco problemáticos en los cambios.
- `npm run build` valida la compilación de producción antes de desplegar.
- No hay un script `lint` definido actualmente en `package.json`.

La verificación actual del repositorio es:

- `npm ci`: completado correctamente.
- `npm run typecheck`: completado correctamente.
- `npm run build`: completado correctamente.
- `npm run check`: puede fallar si los archivos tienen finales de línea distintos de los esperados por Biome. Si ocurre, revisá la salida de Biome y normalizá los finales de línea antes de volver a ejecutar el comando.

Para revisar vulnerabilidades conocidas en las dependencias:

```bash
npm audit
```

## Despliegue de producción

El proyecto está preparado para el despliegue de Next.js en Vercel. En Vercel, importá el repositorio; la URL pública de SEO se toma actualmente de `lib/constants.ts`. Si se implementa una configuración basada en variables de entorno en el futuro, configurala allí sin incluir secretos en el código.

Para una ejecución local de producción, los scripts disponibles son:

```bash
npm run build
npm run start
```

`npm run build` no forma parte de la instalación cotidiana y debe ejecutarse solo cuando corresponda validar una compilación de producción. En un servidor propio, usá Node.js, instalá las dependencias y ejecutá esos scripts según la configuración del proveedor.

## Ubicación del código y los recursos

- `app/page.tsx`: entrada de la página principal.
- `components/home/HomePage.tsx`: estructura y comportamiento de la página de inicio.
- `app/globals.css`: estilos globales y responsive.
- `data/`: datos de servicios, negocios, historia y preguntas frecuentes.
- `lib/constants.ts`: constantes generales, incluida la URL del sitio.
- `public/`: imágenes, logotipo, favicon y otros recursos estáticos.
- `package.json`: scripts y dependencias del proyecto.

## Problemas frecuentes

### `node` o `npm` no se reconoce

Instalá Node.js desde su sitio oficial, cerrá y volvé a abrir la terminal, y comprobá nuevamente `node --version` y `npm --version`.

### El puerto 3000 está ocupado

Detené el proceso que lo está usando o iniciá Next.js en otro puerto:

```bash
npm run dev -- --port 3001
```

Después abrí `http://localhost:3001`.

### Fallan las dependencias o aparecen archivos incompletos

Confirmá que estés en la raíz del repositorio y volvé a instalar:

```bash
npm ci
```

En Windows, un proceso de desarrollo abierto puede bloquear archivos dentro de `node_modules`. Cerrá primero las terminales o servidores de este proyecto y luego repetí la instalación.

### La URL pública no es correcta

Revisá `lib/constants.ts` y verificá que `SITE_URL` tenga la URL completa, incluido `https://`. Si en el futuro se implementa una configuración basada en variables de entorno, esta instrucción deberá adaptarse a esa implementación.

### Los chequeos fallan

Ejecutá `npm run check` y `npm run typecheck` por separado para identificar cuál falla. Leé el archivo y la línea indicados; no tapes el problema agregando excepciones sin entender su causa.

Si Biome reporta diferencias de formato por finales de línea (`CRLF`/`LF`), normalizá los archivos afectados según la configuración del repositorio y ejecutá nuevamente `npm run check`.

Si `npm ci` informa vulnerabilidades, ejecutá `npm audit` para revisar el detalle. No uses `npm audit fix --force` sin comprobar antes los cambios de versiones y su compatibilidad con Next.js.
