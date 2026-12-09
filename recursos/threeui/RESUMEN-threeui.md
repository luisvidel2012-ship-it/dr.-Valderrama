# Resumen del repo MengTo/threeui (ThreeUI Community)

Fuente: https://github.com/MengTo/threeui (clonado el 2026-12-09)
Licencia del código: MIT (Copyright 2026 Meng To). Fuentes: SIL OFL 1.1. Three.js: MIT.
Contenido de terceros: las miniaturas y vídeos del catálogo se cargan desde https://threeui.com y NO están cubiertos por la MIT del repo.

## Qué es

Edición open source, sin login, de ThreeUI: una biblioteca de componentes 3D (Three.js / WebGL) para héroes, fondos, botones y landings.

- 50 componentes padre
- 111 rutas
- 141 registros de variantes gratuitas, más 23 componentes singleton (164 resultados en el catálogo)
- Pro y Beta quedan excluidos.

## Estructura relevante

- `src/components/`: componentes de la aplicación (navegación, búsqueda, documentación, vista previa).
- `src/shaders/`: los componentes 3D, uno por carpeta (por ejemplo `animated-top-dock`, `bell-field`, `constellation-field`, `globe`, `liquid-metal-button`, `orbital-sphere`, `portal-field`, `lumen-cta`, `emerald-horizon`, `japanese-tower`, `koi-studies`, `landscape`, `laser`, `crt`, `condensation`, `dot-matrix`, `energy-orb`, `gallery`, `bookshelf`).
- `src/shaders/landing-pages/`: envoltorios de landings completas (Kage, Working Volumes, Field Manuals, Meng To Sketchbook, Sylva).
- `public/landing-pages/`: HTML de landings completas con sus assets (`kage.html`, `complete-shelf-v2.html`, `bestsellers-book-showcase.html`, `meng-to-sketchbook.html`, `inner-green-3d.html`, carpetas de assets).
- `public/`: `japanese-tower.html`, `landscape.html`, `spark-badge.html`, `synthralos-halftone.html`, `sketchbook/`, `source-code.json`, `community-sync-report.json`.
- `packages/cli/`: CLI de la versión Pro (solo instalación; el código Pro no está publicado).
- `src/data/shaders.tsx`: catálogo de componentes.

## Cómo usarlo

Ejecutar localmente:

```bash
npm install
npm run dev
npm run build   # comprueba tipos y build de producción
```

Instalar en un proyecto React (paquete npm público):

```bash
npm install @designcodeio/threeui
```

```tsx
import { AtTheHorizon } from "@designcodeio/threeui";
import "@designcodeio/threeui/style.css";
```

Los componentes que renderizan HTML completo necesitan sus archivos de runtime en el directorio público de tu app (copiar desde `node_modules/@designcodeio/threeui/lib-dist/assets/`) o sobrescribir `sourceUrl` / `assetBaseUrl`.

## Ramas del repo

- `main` (base, commit 68802d5): versión Community sincronizada desde el repo privado.
- `automation/community-sync`: sincronizaciones automáticas, se integran por PR revisado.
- `codex/fix-issue-1-package-docs`: documentación del paquete.
- `cursor/aura-landing-pages-44ff`: NO fusionada. Añade cinco landings "Aura" nuevas (232 archivos cambiados, +56.112 / −78 líneas). Es la rama más útil si buscas landings completas.

## Sobre las imágenes y escenas

- Las escenas 3D son código (shaders y Three.js), no imágenes estáticas: se renderizan en tiempo real.
- Los assets de texturas y escenas incluidos son propiedad de ThreeUI y van bajo MIT.
- Las miniaturas del catálogo no se redistribuyen: no las reutilices.
- Las fuentes SF Pro se excluyen en la versión pública.

## Notas para fusionar con otras fuentes

- Los componentes son módulos React independientes: se pueden importar por ruta (`@designcodeio/threeui/components/<Nombre>`), lo que facilita combinarlos con otras secciones.
- Three.js pesa unos 150 KB comprimidos antes de la escena (dato de 21st.dev), así que conviene cargarlos solo en el hero.
- Para mantener la atribución y la licencia, conserva `LICENSE`, `ASSET-LICENSES.md`, `FONT-LICENSES.md` y `THIRD_PARTY_NOTICES.md` en tu proyecto.
