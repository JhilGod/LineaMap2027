// src/pages/mapa/components/map/BusStopsLayer.jsx

import { renderToString } from "react-dom/server"; // NUEVA IMPORTACIÓN
import { Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { Star, BusFront } from "lucide-react";
import styles from "./BusStopsLayer.module.css";
import { MAP_CONSTANTS } from "./Map.constants";

const BusStopsLayer = ({ paraderos, favoritos, toggleFavorito, rutas, rutasActivas, toggleRuta }) => {
    const map = useMap();
    
    // CREACIÓN DEL ÍCONO CUMPLIENDO LA ARQUITECTURA (Sin SVG manual ni estilos en línea)
    const iconHtml = renderToString(
        <div className={styles["bus-stop-marker"]}>
            <BusFront size={20} strokeWidth={2.5} />
        </div>
    );

    const iconoParadero = L.divIcon({
        className: '', // Dejamos vacío para que Leaflet no inyecte su fondo blanco por defecto
        html: iconHtml,
        iconSize: [36, 36],
        iconAnchor: [18, 18]
    });

    const enfocarParadero = (lat, lng) => {
        map.flyTo([lat, lng], MAP_CONSTANTS.ZOOM_BUSQUEDA, {
            duration: MAP_CONSTANTS.DURACION_ANIMACION,
            animate: true
        });
    };

    return (
        <>
            {paraderos.map((paradero) => {
                if (!paradero.coordenadas) return null;
                const isFav = favoritos.includes(paradero.id);
                const lineasQuePasan = rutas.filter(ruta => paradero.lineasIds?.includes(ruta.id));

                return (
                    <Marker 
                        key={paradero.id} 
                        position={[paradero.coordenadas.latitude, paradero.coordenadas.longitude]} 
                        icon={iconoParadero}
                        eventHandlers={{ click: () => enfocarParadero(paradero.coordenadas.latitude, paradero.coordenadas.longitude) }}
                    >
                        <Popup minWidth={280}>
                            <div className={styles["popup-container"]}>
                                {paradero.imagen && <img src={paradero.imagen} alt="Paradero" className={styles["popup-image"]}/>}
                                <div className={styles["popup-body"]}>
                                    <div className={styles["popup-header"]}>
                                        <h3 className={styles["popup-title"]}>{paradero.nombre}</h3>
                                        <button onClick={() => toggleFavorito(paradero.id)} className={styles["star-button"]}>
                                            <Star fill={isFav ? "#f1c40f" : "none"} color={isFav ? "#f1c40f" : "var(--muted)"} size={24} />
                                        </button>
                                    </div>
                                    <p className={styles["popup-address"]}>{paradero.direccion}</p>
                                    
                                    {lineasQuePasan.length > 0 && (
                                        <div className={styles["routes-container"]}>
                                            {lineasQuePasan.map(ruta => (
                                                <div key={ruta.id} className={styles["route-item"]}>
                                                    <div className={styles["route-header"]}>
                                                        <BusFront size={14} color="var(--primary)"/> {ruta.nombre}
                                                    </div>
                                                    
                                                    {ruta.ida.coordenadas && (
                                                        <div className={styles["toggle-row"]}>
                                                            <div className={styles["toggle-label"]}>
                                                                <div className={styles["color-dot"]} style={{ backgroundColor: ruta.ida.color }} />
                                                                Ida
                                                            </div>
                                                            <label className={styles.switch} onClick={e => e.stopPropagation()}>
                                                                <input 
                                                                    type="checkbox" 
                                                                    checked={rutasActivas.includes(`${ruta.id}_ida`)} 
                                                                    onChange={() => toggleRuta(ruta.id, "ida")} 
                                                                />
                                                                <span className={styles.slider}></span>
                                                            </label>
                                                        </div>
                                                    )}
                                                    {ruta.vuelta.coordenadas && (
                                                        <div className={styles["toggle-row"]}>
                                                            <div className={styles["toggle-label"]}>
                                                                <div className={styles["color-dot"]} style={{ backgroundColor: ruta.vuelta.color }} />
                                                                Vuelta
                                                            </div>
                                                            <label className={styles.switch} onClick={e => e.stopPropagation()}>
                                                                <input 
                                                                    type="checkbox" 
                                                                    checked={rutasActivas.includes(`${ruta.id}_vuelta`)} 
                                                                    onChange={() => toggleRuta(ruta.id, "vuelta")} 
                                                                />
                                                                <span className={styles.slider}></span>
                                                            </label>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </Popup>
                    </Marker>
                );
            })}
        </>
    );
};

export default BusStopsLayer;