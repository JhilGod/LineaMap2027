// src/pages/mapa/MapaView.jsx

import { useState, useEffect, useMemo, useCallback } from "react";
import { useTranslation } from "react-i18next";
import Map from "./components/map/Map";
import Navbar from "./components/navbar/Navbar";
import Sidebar from "./components/sidebar/Sidebar";
import PanelViaje from "./components/panel-viaje/PanelViaje";
import { useUserContext } from "../../context/useUserContext";
import styles from "./MapaView.module.css";
import { cargarLineas, cargarParaderos } from "../../services/datos";
import { nombreDelPunto } from "../../services/lugares";
import { calcularRutasCercanas } from "../../utils/radar";
import { planificarViaje } from "../../utils/planificador";
import { MAP_CONSTANTS } from "./components/map/Map.constants";

const { RADIO_BUSQUEDA } = MAP_CONSTANTS;

const leerLocal = (clave) => {
    try {
        return JSON.parse(localStorage.getItem(clave)) || [];
    } catch {
        return [];
    }
};

const MapaView = () => {
    const { metadata } = useUserContext();
    const { t, i18n } = useTranslation();
    const mapa = metadata.getMapa();

    const [isActiveSidebar, setSidebar] = useState(false);

    // Origen (GPS, búsqueda o punto del mapa) y destino
    const [ubicacionActual, setUbicacionActual] = useState(null);
    const [ubicacionBuscada, setUbicacionBuscada] = useState(null);
    const [opcionSeleccionada, setOpcionSeleccionada] = useState(null);

    // Hacia dónde debe moverse la cámara (cada cambio dispara una animación)
    const [foco, setFoco] = useState(null);

    // Estado del panel "Cómo llegar"
    const [panelExpandido, setPanelExpandido] = useState(true);
    const [altoPanel, setAltoPanel] = useState(0);
    const [buscandoGps, setBuscandoGps] = useState(false);
    const [errorGps, setErrorGps] = useState(false);

    const [rutas, setRutas] = useState([]);
    const [paraderos, setParaderos] = useState([]);

    const [rutasActivas, setRutasActivas] = useState(() => leerLocal("rutas_activas"));
    const [favoritos, setFavoritos] = useState(() => leerLocal("favs"));

    useEffect(() => { localStorage.setItem("rutas_activas", JSON.stringify(rutasActivas)); }, [rutasActivas]);
    useEffect(() => { localStorage.setItem("favs", JSON.stringify(favoritos)); }, [favoritos]);

    const toggleSidebar = () => setSidebar((prev) => !prev);

    const toggleRuta = (idRuta, direccion) => {
        const clave = `${idRuta}_${direccion}`;
        setRutasActivas((prev) => (prev.includes(clave) ? prev.filter((r) => r !== clave) : [...prev, clave]));
    };

    const toggleFavorito = (idParadero) => {
        setFavoritos((prev) => (prev.includes(idParadero) ? prev.filter((f) => f !== idParadero) : [...prev, idParadero]));
    };

    // ---------- Origen y destino ----------

    const cambiarOrigen = (ubicacion) => {
        setOpcionSeleccionada(null);
        setUbicacionActual(ubicacion);
        setPanelExpandido(true);
    };

    const cambiarDestino = (ubicacion) => {
        setOpcionSeleccionada(null);
        setUbicacionBuscada(ubicacion);
        setPanelExpandido(true);
        if (ubicacion) setFoco({ coordenadas: ubicacion.coordenadas });
    };

    /** Pide la ubicación al dispositivo y la usa como punto de partida. */
    const ubicar = () => {
        if (!navigator.geolocation) {
            setErrorGps(true);
            return;
        }
        setBuscandoGps(true);
        setErrorGps(false);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const coordenadas = [pos.coords.latitude, pos.coords.longitude];
                cambiarOrigen({ nombre: null, coordenadas });
                setFoco({ coordenadas });
                setBuscandoGps(false);
            },
            () => {
                setErrorGps(true);
                setBuscandoGps(false);
                setPanelExpandido(true);
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
        );
    };

    /**
     * Fija un punto elegido en el mapa (mantener presionado) o en un paradero.
     * Si no trae nombre, se muestra "Punto en el mapa" y se busca el nombre de la calle.
     */
    const elegirPunto = async (tipo, coordenadas, nombre) => {
        const cambiar = tipo === "origen" ? cambiarOrigen : cambiarDestino;
        cambiar({ nombre: nombre || t("viaje.puntoEnMapa"), coordenadas });
        if (nombre) return;

        const calle = await nombreDelPunto(coordenadas, i18n.language);
        if (!calle) return;
        const setter = tipo === "origen" ? setUbicacionActual : setUbicacionBuscada;
        // Solo se actualiza si el usuario no eligió otro punto mientras tanto
        setter((actual) => (actual?.coordenadas === coordenadas ? { ...actual, nombre: calle } : actual));
    };

    const intercambiar = () => {
        setOpcionSeleccionada(null);
        setUbicacionActual(ubicacionBuscada);
        setUbicacionBuscada(ubicacionActual);
    };

    const cerrarPanel = () => {
        setOpcionSeleccionada(null);
        setUbicacionActual(null);
        setUbicacionBuscada(null);
        setErrorGps(false);
    };

    /** Muestra en el mapa solo el tramo de la opción elegida. */
    const verOpcion = (opcion) => {
        setOpcionSeleccionada(opcion);
        setRutasActivas([`${opcion.lineaId}_${opcion.direccion}`]);
        // En celular se contrae el panel para dejar ver el mapa
        if (window.matchMedia("(max-width: 767px)").matches) setPanelExpandido(false);
    };

    const alCambiarAltoPanel = useCallback((alto) => setAltoPanel(alto), []);

    // ---------- Cálculos ----------

    const cercanasOrigen = useMemo(
        () => (ubicacionActual ? calcularRutasCercanas(ubicacionActual.coordenadas, rutas, RADIO_BUSQUEDA) : []),
        [ubicacionActual, rutas]
    );
    const cercanasDestino = useMemo(
        () => (ubicacionBuscada ? calcularRutasCercanas(ubicacionBuscada.coordenadas, rutas, RADIO_BUSQUEDA) : []),
        [ubicacionBuscada, rutas]
    );

    // Opciones de viaje directo, respetando el sentido del recorrido
    const opcionesViaje = useMemo(
        () =>
            ubicacionActual && ubicacionBuscada
                ? planificarViaje(ubicacionActual.coordenadas, ubicacionBuscada.coordenadas, rutas, RADIO_BUSQUEDA)
                : null,
        [ubicacionActual, ubicacionBuscada, rutas]
    );

    useEffect(() => {
        const cargarDatos = async () => {
            try {
                const lineas = await cargarLineas();
                setRutas(lineas);
                setParaderos(await cargarParaderos(lineas));
            } catch (error) {
                console.error("Error cargando datos:", error);
            }
        };
        cargarDatos();
    }, []);

    const panelVisible = Boolean(ubicacionActual || ubicacionBuscada || errorGps);

    return (
        <div className={styles.container} style={{ "--alto-panel": `${panelVisible ? altoPanel : 0}px` }}>
            <Navbar onClickMenu={toggleSidebar} setUbicacionBuscada={cambiarDestino} destino={ubicacionBuscada} />
            <Map
                minZoom={mapa.getMinZoom()} maxZoom={mapa.getMaxZoom()} maxBounds={mapa.getMaxBounds()} center={mapa.getCenter()}
                foco={foco}
                ubicacionActual={ubicacionActual} ubicacionBuscada={ubicacionBuscada}
                opcionSeleccionada={opcionSeleccionada}
                onElegirPunto={elegirPunto} onUbicar={ubicar} onClickPunto={() => setPanelExpandido(true)}
                rutas={rutas} rutasActivas={rutasActivas} toggleRuta={toggleRuta}
                paraderos={paraderos} favoritos={favoritos} toggleFavorito={toggleFavorito}
            />
            {panelVisible && (
                <PanelViaje
                    ubicacionActual={ubicacionActual} ubicacionBuscada={ubicacionBuscada}
                    opcionesViaje={opcionesViaje} opcionSeleccionada={opcionSeleccionada} verOpcion={verOpcion}
                    cercanasOrigen={cercanasOrigen} cercanasDestino={cercanasDestino}
                    rutas={rutas} rutasActivas={rutasActivas} toggleRuta={toggleRuta}
                    onUsarMiUbicacion={ubicar} buscandoGps={buscandoGps} errorGps={errorGps}
                    onIntercambiar={intercambiar} onCerrar={cerrarPanel}
                    expandido={panelExpandido} setExpandido={setPanelExpandido} onAltura={alCambiarAltoPanel}
                />
            )}
            {isActiveSidebar && (
                <Sidebar
                    toggleSidebar={toggleSidebar} rutas={rutas} rutasActivas={rutasActivas} toggleRuta={toggleRuta}
                    paraderos={paraderos} favoritos={favoritos} toggleFavorito={toggleFavorito} setUbicacionBuscada={cambiarDestino}
                />
            )}
        </div>
    );
};

export default MapaView;
