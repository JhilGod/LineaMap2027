# LineaMap

App para encontrar qué **colectivo** tomar en **Arica**, Chile. Muestra en el mapa los recorridos de ida y vuelta de cada línea, los paraderos y, dado un origen y un destino, recomienda qué línea tomar, en qué sentido, cuánto caminar y cuánto cuesta el pasaje.

Funciona en el navegador, como app de escritorio (Electron) y como app Android (Capacitor). Está disponible en español e inglés, pensando en turistas.

## Funcionalidades

- **Mapa de líneas**: recorrido de ida y vuelta de cada línea, con colores y animación de sentido.
- **Cómo llegar**: con tu ubicación (GPS), un lugar buscado, un paradero o un punto del mapa (mantener presionado o clic derecho → "Salir desde aquí" / "Ir hasta aquí"), muestra las líneas directas ordenadas por conveniencia en un panel lateral (computador) o inferior (celular):
  - respeta el sentido del recorrido (no recomienda un colectivo que va hacia el otro lado);
  - indica cuánto caminar hasta la ruta, cuánto viajar y cuánto caminar al bajar;
  - marca en el mapa dónde subir y dónde bajar.
- **Tarifa según la hora**: muestra si corresponde la tarifa diurna o la nocturna (ver `src/utils/tarifa.js`).
- **Paraderos** con foto, dirección, líneas que pasan y favoritos.
- **Menú lateral** con buscador de líneas y tarifa actual de cada una.
- **Español / inglés**: según el idioma del dispositivo, con botón para cambiar.
- **Tema claro / oscuro**.
- **Panel de administración** (`/login` → `/admin`):
  - registrar líneas dibujando su recorrido;
  - registrar paraderos con foto (se comprime y se sube a Firebase Storage);
  - **Mantenimiento**: revisa los datos, detecta duplicados y líneas sin recorrido, y los corrige con un clic.

## Tecnologías

| Parte | Tecnología |
| --- | --- |
| Interfaz | React 19 + Vite |
| Mapa | Leaflet + React Leaflet, mapas de OpenStreetMap |
| Búsqueda de lugares | Nominatim (OpenStreetMap) |
| Datos, login y fotos | Firebase (Firestore + Authentication + Storage) |
| Cálculos geográficos | Turf + planificador propio (`src/utils/planificador.js`) |
| Idiomas | i18next |
| Escritorio / Android | Electron / Capacitor |

## Estructura

```text
.
├── src/
│   ├── components/      Componentes reutilizables (Button, Input, Logo...)
│   ├── config/          Firebase y plataformas
│   ├── context/         Estado global (configuración, sesión)
│   ├── i18n/            Idiomas (locales/es.json, locales/en.json)
│   ├── pages/
│   │   ├── mapa/        Vista pública: mapa, buscador, menú lateral
│   │   ├── auth/        Login de administradores
│   │   └── admin/       CRUD de líneas y paraderos
│   ├── services/        Lectura de datos desde Firestore
│   └── utils/           Formatos de datos, planificador, radar, tarifas
├── electron/            App de escritorio
├── scripts/             Herramientas (normalizar datos de Firestore)
├── firestore.rules      Reglas de seguridad de Firestore
├── storage.rules        Reglas de seguridad de Storage (fotos)
├── docs/                Arquitectura y diagramas
├── note/                Requisitos y notas del proyecto
└── backend-postgres/    Backend alternativo en PostgreSQL (archivado, ver su README)
```

## Cómo ejecutarlo

Requisitos: Node.js 20 o superior y **pnpm** (`npm install -g pnpm`).

```bash
pnpm install
```

```bash
pnpm dev
```

Abre la dirección que muestra la consola (normalmente `http://localhost:5173`).

Otros comandos:

| Comando | Qué hace |
| --- | --- |
| `pnpm build` | Compila para producción en `dist/` |
| `pnpm preview` | Sirve la versión compilada |
| `pnpm lint` | Revisa el código con ESLint |
| `pnpm electron:dev` | Abre la app de escritorio (requiere `.env` con `VITE_ENV`) |
| `pnpm normalizar-datos` | Revisa el formato de los datos en Firestore (ver abajo) |

## Datos en Firestore

El formato oficial está documentado en `src/utils/formatos.js`:

- `lineas/{id}`: `nombre`, `tarifaDia`, `tarifaNoche`, `color_ida`, `color_vuelta`, `ruta_ida` y `ruta_vuelta` como listas de `{ lat, lng }`.
- `paraderos/{id}`: `nombre`, `direccion`, `imagen` (URL) y `coordenadas` (GeoPoint).

Firestore no permite listas dentro de listas, por eso cada punto de la ruta es un objeto `{ lat, lng }`.

La app también lee los formatos antiguos (rutas guardadas como texto). Para convertir los datos existentes al formato oficial, la forma más simple es entrar al panel de administración → **Mantenimiento** → **Revisar datos** → **Aplicar cambios**. Los cambios se aplican todos juntos o ninguno.

También se puede revisar desde la terminal (solo lectura):

```bash
pnpm normalizar-datos
```

Y aplicar desde la terminal, con una cuenta administradora:

```bash
ADMIN_EMAIL=tu@correo.cl ADMIN_PASSWORD=tu-clave pnpm normalizar-datos --aplicar
```

## Seguridad

La configuración de Firebase en `src/config/firebase.js` es pública por diseño: toda app web de Firebase la expone. Lo que protege los datos son las **reglas de Firestore**.

1. En la consola de Firebase, abre **Authentication** y copia el **UID** de cada administrador.
2. En **Firestore Database**, crea la colección `admins` con un documento por administrador. El ID del documento es su UID; el contenido puede ser solo `{ nombre: "..." }`.
3. En **Firestore Database → Reglas**, pega el contenido de `firestore.rules` y presiona **Publicar**.
4. En **Storage**, activa el servicio si no lo está (los proyectos nuevos necesitan el plan **Blaze**, que incluye uso gratuito; conviene configurar una alerta de presupuesto). Luego, en **Storage → Reglas**, pega `storage.rules` y presiona **Publicar**.

Así cualquiera puede ver las líneas y las fotos, pero solo los administradores pueden modificarlas.
