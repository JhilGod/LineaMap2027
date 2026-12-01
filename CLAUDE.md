# LineaMap: guía para Claude

App de colectivos de Arica (React + Vite + Leaflet + Firebase). Detalles en `README.md`.

## Reglas del proyecto

- Gestor de paquetes: **pnpm** (nunca npm ni yarn para instalar dependencias).
- Antes de terminar un cambio, ejecutar `pnpm build` y `pnpm lint` sobre los archivos tocados.
- Los archivos de `src/` usan saltos de línea **CRLF**: mantenerlos al editar.
- Textos visibles para el usuario en la vista pública (`src/pages/mapa`): usar i18n (`useTranslation`) y agregar la clave en `src/i18n/locales/es.json` **y** `en.json`. El panel de administración está solo en español.
- Estilos con CSS Modules (`Componente.module.css`), clases en kebab-case.
- Código y comentarios en español.

## Datos

- Firebase está dividido por servicio para que la vista pública cargue poco: `config/firebase.js` (app), `config/firestore.js` (Firestore completo, admin y scripts), `config/auth.js`, `config/storage.js`. La vista pública lee con Firestore "lite" en `services/datos.js`. No importar Auth, Storage ni Firestore completo desde `src/pages/mapa`.
- No usar `react-dom/server`: para íconos en marcadores de Leaflet usar `src/utils/iconos.js`.
- Firestore es la única fuente de datos. El formato oficial y los convertidores están en `src/utils/formatos.js`. Toda lectura de Firestore en la vista pública pasa por `src/services/datos.js`.
- Firestore no acepta listas anidadas: las rutas se guardan como `[{ lat, lng }]` y en la app se usan como `[[lat, lng]]`.
- No escribir en Firestore de producción sin autorización explícita. `pnpm normalizar-datos` sin `--aplicar` es solo lectura.
- Fotos de paraderos: Firebase Storage, carpeta `paraderos/` (`src/services/imagenes.js`). No enlazar imágenes de Google.
- La revisión/limpieza de datos está en `src/utils/normalizacion.js` (usada por la página Mantenimiento y por el script).
- `firestore.rules` y `storage.rules` deben mantenerse coherentes (admins = colección `admins` por UID).
- `backend-postgres/` está archivado y no se usa.

## Lógica clave

- `src/utils/planificador.js`: recomienda líneas directas entre dos puntos respetando el sentido del recorrido.
- `src/utils/radar.js`: líneas que pasan cerca de un punto.
- `src/utils/tarifa.js`: horario de tarifa nocturna (confirmar el horario oficial).
