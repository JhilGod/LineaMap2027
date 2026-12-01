// src/pages/mapa/components/map/Map.jsx

import { useEffect } from "react";
import { renderToString } from "react-dom/server";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import styles from "./Map.module.css";
import clsx from "clsx";
import MapControls from "./MapControls";
import TransportLayers from "./TransportLayers";
import BusStopsLayer from "./BusStopsLayer";
import { MAP_CONSTANTS } from "./Map.constants";
import { MapPin, Car, User, Sparkles } from "lucide-react";

const RadarPopupContent = ({ titulo, iconDef, resultadoRadar, rutas, rutasActivas, toggleRuta }) => {
    const lineas = rutas.filter(r => resultadoRadar.ids.includes(r.id));
    const IconoBase = iconDef;

    // SIMPLIFICAR TEXTO: Tomamos solo la primera parte antes de la coma (ej: "Hospital Regional")
    const nombreSimplificado = titulo ? titulo.split(",")[0] : "";

    return (
        <div className={styles["popup-container"]}>
            <div className={styles["popup-body"]}>
                <div className={styles["popup-header"]}>
                    <h3 className={styles["popup-title"]}>
                        <IconoBase size={18} color="var(--primary)" />
                        {nombreSimplificado}
                    </h3>
                </div>
                
                <div className={styles["routes-container"]}>
                    {resultadoRadar.cruzado && (
                        <div className={styles["cruzado-badge"]}>
                            <Sparkles size={14} /> Colectivos directos al destino
                        </div>
                    )}

                    {lineas.length > 0 ? (
                        lineas.map(ruta => (
                            <div key={ruta.id} className={styles["route-item"]}>
                                <div className={styles["route-header"]}>
                                    <Car size={14} color="var(--primary)"/> {ruta.nombre}
                                </div>
                                {ruta.ida.coordenadas && (
                                    <div className={styles["toggle-row"]}>
                                        <div className={styles["toggle-label"]}>
                                            <div className={styles["color-dot"]} style={{ backgroundColor: ruta.ida.color }} />
                                            Ida
                                        </div>
                                        <label className={styles.switch} onClick={e => e.stopPropagation()}>
                                            <input type="checkbox" checked={rutasActivas.includes(`${ruta.id}_ida`)} onChange={() => toggleRuta(ruta.id, "ida")} />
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
                                            <input type="checkbox" checked={rutasActivas.includes(`${ruta.id}_vuelta`)} onChange={() => toggleRuta(ruta.id, "vuelta")} />
                                            <span className={styles.slider}></span>
                                        </label>
                                    </div>
                                )}
                            </div>
                        ))
                    ) : (
                        <p className={styles["empty-message"]}>
                            {resultadoRadar.cruzado 
                                ? "No hay colectivos directos que conecten tu posición con este destino." 
                                : "No se encontraron colectivos a menos de 600 metros."}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
};

const CameraController = ({ ubicacionBuscada }) => {
    const map = useMap();
    useEffect(() => {
        if (!ubicacionBuscada?.coordenadas) return;
        map.flyTo(ubicacionBuscada.coordenadas, MAP_CONSTANTS.ZOOM_BUSQUEDA, {
            duration: MAP_CONSTANTS.DURACION_ANIMACION, animate: true
        });
    }, [ubicacionBuscada, map]);
    return null;
};

const Map = ({
    children, center, zoom = 13, minZoom, maxZoom, maxBounds, className, 
    ubicacionBuscada, setUbicacionBuscada, ubicacionActual, setUbicacionActual, 
    resultadoRadar, rutas, rutasActivas, toggleRuta, paraderos, favoritos, toggleFavorito, ...props
}) => {
    const userIconHtml = renderToString(
        <div className={styles["user-marker"]}><User size={20} strokeWidth={2.5} /></div>
    );
    const iconoUsuario = L.divIcon({ className: '', html: userIconHtml, iconSize: [36, 36], iconAnchor: [18, 18] });

    return (
        <MapContainer
            center={center} maxBoundsViscosity={1.0} maxBounds={maxBounds} zoom={zoom}
            minZoom={minZoom} maxZoom={maxZoom} className={clsx(className, styles.map)}
            zoomControl={false} {...props}
        >
            <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
            
            <CameraController ubicacionBuscada={ubicacionBuscada} />

            {ubicacionActual && (
                <Marker position={ubicacionActual.coordenadas} icon={iconoUsuario}>
                    <Popup minWidth={280}>
                        <RadarPopupContent 
                            titulo={ubicacionActual.nombre} iconDef={User}
                            resultadoRadar={resultadoRadar} rutas={rutas} 
                            rutasActivas={rutasActivas} toggleRuta={toggleRuta}
                        />
                    </Popup>
                </Marker>
            )}

            {ubicacionBuscada && (
                <Marker position={ubicacionBuscada.coordenadas}>
                    <Popup minWidth={280}>
                        <RadarPopupContent 
                            titulo={ubicacionBuscada.nombre} iconDef={MapPin}
                            resultadoRadar={resultadoRadar} rutas={rutas} 
                            rutasActivas={rutasActivas} toggleRuta={toggleRuta}
                        />
                    </Popup>
                </Marker>
            )}

            <TransportLayers rutas={rutas} rutasActivas={rutasActivas} />
            <BusStopsLayer paraderos={paraderos} favoritos={favoritos} toggleFavorito={toggleFavorito} rutas={rutas} rutasActivas={rutasActivas} toggleRuta={toggleRuta} />

            {children}
            <MapControls setUbicacionActual={setUbicacionActual} />
        </MapContainer>
    );
};

export default Map;