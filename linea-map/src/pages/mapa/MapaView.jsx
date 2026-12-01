// src/pages/mapa/MapaView.jsx

import { useState, useEffect } from "react";
import Map from "./components/map/Map";
import Navbar from "./components/navbar/Navbar";
import { useUserContext } from "../../context/useUserContext";
import styles from "./MapaView.module.css";
import Sidebar from "./components/sidebar/Sidebar";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../config/firebase";
import { calcularRutasCercanas } from "../../utils/radar";

const MapaView = () => {
    const { metadata } = useUserContext();
    const mapa = metadata.getMapa();
    
    const [isActiveSidebar, setSidebar] = useState(false);
    
    // ESTADOS DE ENRUTAMIENTO
    const [ubicacionBuscada, setUbicacionBuscada] = useState(null); // Destino
    const [ubicacionActual, setUbicacionActual] = useState(null);   // Origen (GPS)
    const [resultadoRadar, setResultadoRadar] = useState({ ids: [], cruzado: false });
    
    const [rutas, setRutas] = useState([]);
    const [paraderos, setParaderos] = useState([]);
    
    const [rutasActivas, setRutasActivas] = useState(() => {
        const guardadas = localStorage.getItem("rutas_activas");
        return guardadas ? JSON.parse(guardadas) : [];
    });
    const [favoritos, setFavoritos] = useState(() => {
        const favs = localStorage.getItem("favs");
        return favs ? JSON.parse(favs) : [];
    });

    const toggleSidebar = () => setSidebar(prev => !prev);

    useEffect(() => { localStorage.setItem("rutas_activas", JSON.stringify(rutasActivas)); }, [rutasActivas]);
    useEffect(() => { localStorage.setItem("favs", JSON.stringify(favoritos)); }, [favoritos]);

    const toggleRuta = (idRuta, direccion) => {
        const clave = `${idRuta}_${direccion}`;
        setRutasActivas(prev => prev.includes(clave) ? prev.filter(r => r !== clave) : [...prev, clave]);
    };

    const toggleFavorito = (idParadero) => {
        setFavoritos(prev => prev.includes(idParadero) ? prev.filter(f => f !== idParadero) : [...prev, idParadero]);
    };

    // EL MOTOR DE ENRUTAMIENTO (Cruza Origen y Destino)
    useEffect(() => {
        if (rutas.length === 0) return;

        const idsOrigen = ubicacionActual ? calcularRutasCercanas(ubicacionActual.coordenadas, rutas, 600) : null;
        const idsDestino = ubicacionBuscada ? calcularRutasCercanas(ubicacionBuscada.coordenadas, rutas, 600) : null;

        if (idsOrigen && idsDestino) {
            // INTERSECCIÓN: Rutas que pasan por tu GPS "Y" por tu destino
            const rutasConectoras = idsOrigen.filter(id => idsDestino.includes(id));
            setResultadoRadar({ ids: rutasConectoras, cruzado: true });
        } else if (idsOrigen) {
            setResultadoRadar({ ids: idsOrigen, cruzado: false });
        } else if (idsDestino) {
            setResultadoRadar({ ids: idsDestino, cruzado: false });
        } else {
            setResultadoRadar({ ids: [], cruzado: false });
        }
    }, [ubicacionActual?.coordenadas, ubicacionBuscada?.coordenadas, rutas]);

    // DESCARGA Y CRUCE DE DATOS
    useEffect(() => {
        const cargarDatos = async () => {
            try {
                const rutasSnapshot = await getDocs(collection(db, "lineas"));
                const rutasProcesadas = [];
                rutasSnapshot.forEach((doc) => {
                    const datos = doc.data();
                    let nombreBase = (datos.nombre || "Sin Nombre").replace(/ \((Ida|Vuelta|ida|vuelta)\)/gi, "").trim();
                    
                    const formatearCoordenadas = (coords) => {
                        if (!coords || String(coords).trim() === "") return null;
                        try {
                            const parsed = typeof coords === 'string' ? JSON.parse(coords) : coords;
                            return parsed.map(punto => {
                                const val0 = parseFloat(punto[0]);
                                const val1 = parseFloat(punto[1]);
                                return Math.abs(val0) < Math.abs(val1) ? [val0, val1] : [val1, val0];
                            });
                        } catch (e) { return null; }
                    };

                    rutasProcesadas.push({
                        id: doc.id,
                        nombre: nombreBase,
                        tarifaDia: datos.tarifaDia || 1000,
                        tarifaNoche: datos.tarifaNoche || 1300,
                        ida: { coordenadas: formatearCoordenadas(datos.ruta_ida), color: datos.color_ida || datos.color || "#1e90ff" },
                        vuelta: { coordenadas: formatearCoordenadas(datos.ruta_vuelta), color: datos.color_vuelta || datos.color || "#ba1a3a" }
                    });
                });
                setRutas(rutasProcesadas);

                const paraderosSnapshot = await getDocs(collection(db, "paraderos"));
                const paraderosProcesados = paraderosSnapshot.docs.map(doc => {
                    const data = doc.data();
                    let lineasIds = [];
                    if (data.coordenadas) {
                        lineasIds = calcularRutasCercanas([data.coordenadas.latitude, data.coordenadas.longitude], rutasProcesadas, 300);
                    }
                    return { id: doc.id, ...data, lineasIds };
                });
                setParaderos(paraderosProcesados);
            } catch (error) {
                console.error("Error cargando datos:", error);
            }
        };
        cargarDatos();
    }, []);

    return (
        <div className={styles.container}>
            <Navbar onClickMenu={toggleSidebar} setUbicacionBuscada={setUbicacionBuscada} />
            <Map 
                minZoom={mapa.getMinZoom()} maxZoom={mapa.getMaxZoom()} maxBounds={mapa.getMaxBounds()} center={mapa.getCenter()}
                ubicacionBuscada={ubicacionBuscada} setUbicacionBuscada={setUbicacionBuscada}
                ubicacionActual={ubicacionActual} setUbicacionActual={setUbicacionActual}
                resultadoRadar={resultadoRadar}
                rutas={rutas} rutasActivas={rutasActivas} toggleRuta={toggleRuta} 
                paraderos={paraderos} favoritos={favoritos} toggleFavorito={toggleFavorito}
            />
            {isActiveSidebar && (
                <Sidebar 
                    toggleSidebar={toggleSidebar} rutas={rutas} rutasActivas={rutasActivas} toggleRuta={toggleRuta}
                    paraderos={paraderos} favoritos={favoritos} toggleFavorito={toggleFavorito} setUbicacionBuscada={setUbicacionBuscada} 
                />
            )}
        </div>
    );
};

export default MapaView;