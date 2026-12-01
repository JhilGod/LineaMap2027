# LineaMap Frontend Architecture

## Descripcion general

LineaMap es una aplicacion frontend construida como una **Single Page Application (SPA)** utilizando React + Vite.

La aplicacion esta disenada como una interfaz de mapa interactivo multiplataforma, con soporte para:

* Navegador web.
* Aplicacion de escritorio mediante Electron.
* Aplicacion movil mediante Capacitor.

El sistema utiliza una arquitectura modular basada en componentes, separacion por responsabilidades y un modelo de estado global mediante React Context.

---

# Arquitectura general

```text
                    Usuario
                       |
                       v
              React Application
                       |
                       v
                  App.jsx
                       |
                       v
                 MapaView
                       |
        +--------------+--------------+
        |              |              |
        v              v              v
     Navbar          Map          Sidebar
        |              |              |
        v              v              v
  Components      Leaflet API     Components

                       |
                       v

              Global Application State

                       |
                       v

             UserConfigProvider
```

---

# Tipo de aplicacion

## Single Page Application (SPA)

LineaMap funciona como una aplicacion de una sola pagina.

Caracteristicas:

* Existe un unico punto de entrada.
* No utiliza navegacion tradicional entre paginas.
* La interfaz cambia mediante estados React.
* Los componentes se montan y desmontan dinamicamente.

Flujo principal:

```text
index.html
     |
     v
main.jsx
     |
     v
<App />
     |
     v
<MapaView />
```

---

# Stack tecnologico

## Core

| Tecnologia      | Uso                                 |
| --------------- | ----------------------------------- |
| React           | Construccion de interfaz            |
| Vite            | Sistema de desarrollo y empaquetado |
| JavaScript ES6+ | Lenguaje principal                  |
| CSS Modules     | Estilos encapsulados                |

---

## Integraciones

| Tecnologia    | Uso                         |
| ------------- | --------------------------- |
| Leaflet       | Motor de mapas              |
| React Leaflet | Integracion React + Leaflet |
| Lucide React  | Iconografia                 |
| i18next       | Internacionalizacion        |
| Electron      | Aplicacion escritorio       |
| Capacitor     | Aplicacion movil            |

---

# Estructura del proyecto

```text
src/
|
├── components/
|   └── Componentes reutilizables globales
|
├── config/
|   └── Configuracion general del frontend
|
├── context/
|   └── Estado global React
|
├── i18n/
|   └── Sistema de idiomas
|
├── models/
|   └── Modelos de dominio
|
├── pages/
|   └── Vistas principales
|
├── theme/
|   └── Sistema visual global
|
├── utils/
|   └── Funciones auxiliares
|
├── App.jsx
└── main.jsx
```

---

# Punto de entrada

## main.jsx

Responsabilidad:

* Inicializar React.
* Cargar estilos globales.
* Registrar proveedores globales.
* Montar la aplicacion.

Flujo:

```text
main.jsx

    |
    +-- Theme
    |
    +-- i18n
    |
    +-- UserConfigProvider
              |
              v
             App
```

---

# Capa de aplicacion

## App.jsx

Responsabilidad:

Definir la vista principal de la aplicacion.

Actualmente:

```jsx
const App = () => {
    return <MapaView/>
}
```

La aplicacion esta orientada a una unica experiencia:

```text
App
 |
 v
MapaView
```

---

# Capa de vistas

Ubicacion:

```text
src/pages
```

Contiene las pantallas completas de la aplicacion.

Actualmente:

```text
pages/

└── mapa/
    |
    ├── MapaView.jsx
    ├── components/
    └── styles
```

---

# MapaView

Es el contenedor principal del modulo mapa.

Responsabilidades:

* Coordinar componentes principales.
* Consumir configuracion del usuario.
* Administrar estados de interfaz.

Componentes controlados:

```text
MapaView

├── Navbar
|
├── Map
|
└── Sidebar
```

---

# Arquitectura de componentes

Los componentes estan divididos en dos niveles.

---

## Componentes globales

Ubicacion:

```text
src/components
```

Son componentes independientes del dominio.

Ejemplo:

```text
components/

├── Button
├── Input
├── Text
└── Logo
```

Caracteristicas:

* Reutilizables.
* No conocen logica del mapa.
* Reciben configuracion mediante props.

Ejemplo:

```jsx
<Button
    buttonType="PRIMARY"
>
    Guardar
</Button>
```

---

## Componentes especificos del modulo

Ubicacion:

```text
pages/mapa/components
```

Contienen logica relacionada con mapas.

Ejemplo:

```text
mapa/

├── map
│   ├── Map.jsx
│   └── MapControls.jsx
|
├── navbar
|
└── sidebar
```

Estos componentes conocen el dominio de LineaMap.

---

# Gestion del estado

## React Context

Ubicacion:

```text
src/context
```

Actualmente existe:

```text
UserConfigProvider
        |
        v
UserConfigContext
```

Responsabilidad:

Mantener informacion global:

* Metadata de aplicacion.
* Configuracion del mapa.
* Preferencias del usuario.

---

## Flujo de datos

```text
UserConfigProvider

        |
        v

Context

        |
        v

useUserContext()

        |
        v

Componentes
```

---

# Modelo de dominio

Ubicacion:

```text
src/models
```

Contiene clases que representan entidades del sistema.

Actualmente:

```text
models/

├── mapa
│   └── Mapa.js
|
└── metadata
    └── Metadata_app.js
```

---

# Mapa_info

Representa configuracion del mapa:

* Limites geograficos.
* Centro calculado.
* Zoom minimo.
* Zoom maximo.

Modelo:

```text
Mapa_info

{
    bounds,
    center,
    minZoom,
    maxZoom
}
```

---

# Metadata_app

Representa informacion general de la aplicacion.

Relacion:

```text
Metadata_app

       |
       |
       v

Mapa_info
```

---

# Sistema de estilos

Ubicacion:

```text
src/theme
```

Arquitectura:

```text
theme/

├── default.css
└── themes.css
```

---

## default.css

Contiene:

* Reset CSS.
* Variables base.
* Configuracion global.
* Scroll.
* Elementos HTML.

---

## CSS Modules

Cada componente posee estilos aislados:

```text
Button.jsx

        |
        v

Button.module.css
```

Ventajas:

* Evita conflictos CSS.
* Mantiene estilos cerca del componente.
* Facilita mantenimiento.

---

# Sistema de internacionalizacion

Ubicacion:

```text
src/i18n
```

Implementado mediante:

```text
i18next
```

Estructura:

```text
i18n/

├── config.js
├── index.js
└── locales/

    └── es.json
```

Flujo:

```text
Component
    |
    v
useTranslation()
    |
    v
locales/es.json
```

---

# Arquitectura multiplataforma

LineaMap utiliza una capa de deteccion de plataforma.

Ubicacion:

```text
src/config/platform.js
src/utils/device.js
```

Plataformas soportadas:

```text
PLATFORM

├── WEB
├── DESKTOP
└── ANDROID
```

Flujo:

```text
Aplicacion

    |
    v

getPlatform()

    |
    +---- Browser
    |
    +---- Electron
    |
    +---- Android
```

---

# Electron

Ubicacion:

```text
electron/
```

Responsabilidad:

Gestionar funcionalidades nativas:

* Ventanas.
* IPC.
* Configuracion.
* Variables de entorno.

Arquitectura:

```text
Electron Main Process

        |
        v

Preload

        |
        v

React Frontend
```

---

# Principios arquitectonicos

## Separacion de responsabilidades

| Capa       | Responsabilidad       |
| ---------- | --------------------- |
| Components | UI reutilizable       |
| Pages      | Composicion de vistas |
| Models     | Datos del dominio     |
| Context    | Estado global         |
| Utils      | Funciones auxiliares  |
| Config     | Configuracion         |
| Theme      | Sistema visual        |

---

## Reutilizacion

Los componentes comunes no dependen del negocio.

Ejemplo correcto:

```text
Button
 |
 v
Recibe props
```

Ejemplo incorrecto:

```text
Button
 |
 v
Conoce MapaView
```

---

# Escalabilidad

La arquitectura permite agregar:

* Nuevas vistas.
* Nuevos modulos.
* Nuevas plataformas.
* Nuevos idiomas.
* Nuevas fuentes de datos.

---

# Estado actual de navegacion

Actualmente:

```text
/
 |
 v
MapaView
```

No existe un sistema de rutas.

Si el proyecto requiere multiples modulos:

```text
/
├── mapa
├── configuracion
├── usuarios
└── ayuda
```

Se recomienda incorporar:

```text
react-router-dom
```

---

# Convenciones del proyecto

## Componentes

Formato:

```text
NombreComponente/

├── NombreComponente.jsx
└── NombreComponente.module.css
```

---

## Constantes

Ubicacion:

```text
NombreComponente.constants.js
```

Ejemplo:

```text
Button.constants.js
```

---

## Clases CSS

Se utiliza:

```text
kebab-case
```

Ejemplo:

```css
.button-size-medium
```

---

# Resumen

LineaMap utiliza una arquitectura:

```text
React SPA
    +
Component Based Architecture
    +
Domain Models
    +
Context State Management
    +
CSS Modules
    +
Electron/Capacitor Integration
```

La estructura esta preparada para evolucionar desde una aplicacion de mapa unica hacia una plataforma geoespacial modular.

# Gestor de paquetes

## pnpm obligatorio

El proyecto utiliza **pnpm** como unico gestor de paquetes oficial.

No se debe utilizar:

* npm
* yarn
* bun

El uso de pnpm garantiza:

* Instalaciones consistentes mediante `pnpm-lock.yaml`.
* Mejor rendimiento en instalacion de dependencias.
* Menor consumo de espacio mediante almacenamiento compartido.
* Entornos de desarrollo reproducibles.

---

# Instalacion de pnpm

Si pnpm no esta instalado:

```bash
npm install -g pnpm
```

Verificar instalacion:

```bash
pnpm --version
```

---

# Instalacion del proyecto

Clonar el repositorio:

```bash
git clone <repository-url>
```

Entrar al proyecto:

```bash
cd linea-map
```

Instalar dependencias:

```bash
pnpm install
```

---

# Scripts disponibles

Ejecutar en modo desarrollo:

```bash
pnpm dev
```

Crear compilacion de produccion:

```bash
pnpm build
```

Previsualizar compilacion:

```bash
pnpm preview
```

---

# Reglas de dependencias

Las dependencias deben ser administradas exclusivamente mediante pnpm.

Agregar una dependencia:

```bash
pnpm add nombre-paquete
```

Agregar una dependencia de desarrollo:

```bash
pnpm add -D nombre-paquete
```

Eliminar una dependencia:

```bash
pnpm remove nombre-paquete
```

No modificar manualmente:

```text
pnpm-lock.yaml
```

Este archivo debe mantenerse versionado para asegurar que todos los desarrolladores utilicen las mismas versiones de dependencias.
