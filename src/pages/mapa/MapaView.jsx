// src/pages/mapa/MapaView.jsx

import { useState, useEffect, useMemo } from "react";
import Map from "./components/map/Map";
import Navbar from "./components/navbar/Navbar";
import { useUserContext } from "../../context/useUserContext";
import styles from "./MapaView.module.css";
import Sidebar from "./components/sidebar/Sidebar";
import { cargarLineas, cargarParaderos } from "../../services/datos";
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
    const mapa = metadata.getMapa();

    const [isActiveSidebar, setSidebar] = useState(false);

    // Origen (GPS o un lugar elegido con "Salir desde aquí") y destino (búsqueda)
    const [ubicacionActual, setUbicacionActual] = useState(null);
    const [ubicacionBuscada, setUbicacionBuscada] = useState(null);
    const [opcionSeleccionada, setOpcionSeleccionada] = useState(null);

    const [rutas, setRutas] = useState([]);
    const [paraderos, setParaderos] = useState([]);

    const [rutasActivas, setRutasActivas] = useState(() => leerLocal("rutas_activas"));
    const [favoritos, setFavoritos] = useState(() => leerLocal("favs"));

    const toggleSidebar = () => setSidebar((prev) => !prev);

    useEffect(() => { localStorage.setItem("rutas_activas", JSON.stringify(rutasActivas)); }, [rutasActivas]);
    useEffect(() => { localStorage.setItem("favs", JSON.stringify(favoritos)); }, [favoritos]);

    const toggleRuta = (idRuta, direccion) => {
        const clave = `${idRuta}_${direccion}`;
        setRutasActivas((prev) => (prev.includes(clave) ? prev.filter((r) => r !== clave) : [...prev, clave]));
    };

    const toggleFavorito = (idParadero) => {
        setFavoritos((prev) => (prev.includes(idParadero) ? prev.filter((f) => f !== idParadero) : [...prev, idParadero]));
    };

    // Al cambiar origen o destino, la opción elegida deja de ser válida
    const cambiarOrigen = (ubicacion) => { setOpcionSeleccionada(null); setUbicacionActual(ubicacion); };
    const cambiarDestino = (ubicacion) => { setOpcionSeleccionada(null); setUbicacionBuscada(ubicacion); };

    /** Convierte el destino actual en punto de partida (para quien no usa GPS). */
    const usarDestinoComoOrigen = () => {
        if (!ubicacionBuscada) return;
        cambiarOrigen(ubicacionBuscada);
        setUbicacionBuscada(null);
    };

    /** Muestra en el mapa solo el tramo de la opción elegida. */
    const verOpcion = (opcion) => {
        setOpcionSeleccionada(opcion);
        setRutasActivas([`${opcion.lineaId}_${opcion.direccion}`]);
    };

    // Líneas que pasan cerca de cada punto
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

    return (
        <div className={styles.container}>
            <Navbar onClickMenu={toggleSidebar} setUbicacionBuscada={cambiarDestino} />
            <Map
                minZoom={mapa.getMinZoom()} maxZoom={mapa.getMaxZoom()} maxBounds={mapa.getMaxBounds()} center={mapa.getCenter()}
                ubicacionBuscada={ubicacionBuscada}
                ubicacionActual={ubicacionActual} setUbicacionActual={cambiarOrigen}
                cercanasOrigen={cercanasOrigen} cercanasDestino={cercanasDestino}
                opcionesViaje={opcionesViaje} opcionSeleccionada={opcionSeleccionada} verOpcion={verOpcion}
                usarDestinoComoOrigen={usarDestinoComoOrigen}
                rutas={rutas} rutasActivas={rutasActivas} toggleRuta={toggleRuta}
                paraderos={paraderos} favoritos={favoritos} toggleFavorito={toggleFavorito}
            />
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
