# Backend PostgreSQL (archivado)

API en Express + PostgreSQL/PostGIS que se desarrolló como alternativa a Firebase. **La app actual no la usa**: la app lee y guarda todo en Firebase (Firestore).

Se conserva como referencia porque incluye ideas útiles para el futuro:

- Ciudades con límites geográficos, para expandir la app a otras ciudades.
- Empresas y transportistas asociados a cada línea.
- Validación de que una ruta esté dentro de la ciudad y siga calles reales (datos de OpenStreetMap).
- Login de administradores con JWT.

## Estado

- **No arranca tal como está**: depende de una librería local `vsl` (`"vsl": "link:../vsl"` en `package.json`) que no está en este repositorio.
- Requiere PostgreSQL con PostGIS y una tabla `planet_osm_roads` importada con `osm2pgsql`.
- Variables de entorno necesarias: `MODE`, `PORT`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `PASSWORD_SALT`, `PASSWORD_MIN`, `PASSWORD_MAX`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`.

Conviene retomarlo si la app crece a varias ciudades o necesita planificar viajes con transbordo en el servidor.
