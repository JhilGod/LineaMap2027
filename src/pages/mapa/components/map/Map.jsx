// src/pages/mapa/components/map/Map.jsx

import { useEffect } from "react";
import { renderToString } from "react-dom/server";
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, Tooltip, useMap } from "react-leaflet";
import { useTranslation } from "react-i18next";
import L from "leaflet";
import styles from "./Map.module.css";
import clsx from "clsx";
import MapControls from "./MapControls";
import TransportLayers from "./TransportLayers";
import BusStopsLayer from "./BusStopsLayer";
import LineaToggles from "../lineas/LineaToggles";
import { MAP_CONSTANTS } from "./Map.constants";
import { MapPin, Car, User, Sparkles, Footprints, Navigation, Eye } from "lucide-react";
import { formatearDistancia } from "../../../../utils/planificador";
import { tarifaActual, formatearPesos } from "../../../../utils/tarifa";

/** Máximo de opciones de viaje que se muestran en el popup. */
const MAX_OPCIONES = 5;

const nombreCorto = (nombre) => (nombre ? nombre.split(",")[0] : "");

/** Lista de líneas que pasan cerca de un punto, con sus interruptores. */
const LineasCercanas = ({ ids, rutas, rutasActivas, toggleRuta }) => {
    const { t } = useTranslation();
    const lineas = rutas.filter((r) => ids.includes(r.id));

    if (lineas.length === 0) {
        return <p className={styles["empty-message"]}>{t("radar.sinCercanas", { metros: MAP_CONSTANTS.RADIO_BUSQUEDA })}</p>;
    }

    return (
        <>
            <p className={styles["section-label"]}>{t("radar.cercanas")}</p>
            {lineas.map((ruta) => (
                <div key={ruta.id} className={styles["route-item"]}>
                    <div className={styles["route-header"]}>
                        <Car size={14} color="var(--primary)" /> {ruta.nombre}
                    </div>
                    <LineaToggles ruta={ruta} rutasActivas={rutasActivas} toggleRuta={toggleRuta} />
                </div>
            ))}
        </>
    );
};

/** Tarjeta de una opción de viaje: qué línea tomar, cuánto caminar y tarifa. */
const OpcionViaje = ({ opcion, ruta, esMejor, seleccionada, verOpcion }) => {
    const { t, i18n } = useTranslation();
    const sentido = t(`comun.${opcion.direccion}`);
    const tarifa = tarifaActual(ruta);
    const color = ruta[opcion.direccion].color;
    const d = (m) => formatearDistancia(m, i18n.language);

    return (
        <div className={clsx(styles["trip-card"], seleccionada && styles["trip-card-selected"])} style={{ borderLeftColor: color }}>
            {esMejor && (
                <div className={styles["cruzado-badge"]}>
                    <Sparkles size={12} /> {t("viaje.mejorOpcion")}
                </div>
            )}
            <div className={styles["route-header"]}>
                <Car size={14} color={color} /> {t("viaje.toma", { linea: ruta.nombre, sentido })}
            </div>
            <ul className={styles["trip-steps"]}>
                <li><Footprints size={13} /> {t("viaje.caminaHasta", { distancia: d(opcion.caminarOrigen) })}</li>
                <li><Navigation size={13} /> {t("viaje.viaja", { distancia: d(opcion.distanciaViaje) })}</li>
                <li><Footprints size={13} /> {t("viaje.caminaDesde", { distancia: d(opcion.caminarDestino) })}</li>
            </ul>
            <div className={styles["trip-footer"]}>
                <span className={styles["trip-fare"]}>
                    {t("tarifa.ahora")}: <strong>{formatearPesos(tarifa.monto)}</strong>{" "}
                    ({t(tarifa.nocturna ? "tarifa.nocturna" : "tarifa.diurna")})
                </span>
                <button type="button" className={styles["link-button"]} onClick={() => verOpcion(opcion)}>
                    <Eye size={13} /> {t("viaje.verEnMapa")}
                </button>
            </div>
        </div>
    );
};

/** Contenido del popup del destino buscado. */
const DestinoPopup = ({ ubicacion, ubicacionActual, opcionesViaje, opcionSeleccionada, verOpcion, cercanasDestino, usarDestinoComoOrigen, rutas, rutasActivas, toggleRuta }) => {
    const { t } = useTranslation();
    const opciones = (opcionesViaje || []).slice(0, MAX_OPCIONES);
    const rutaPorId = (id) => rutas.find((r) => r.id === id);

    return (
        <div className={styles["popup-container"]}>
            <div className={styles["popup-body"]}>
                <div className={styles["popup-header"]}>
                    <h3 className={styles["popup-title"]}>
                        <MapPin size={18} color="var(--primary)" />
                        {nombreCorto(ubicacion.nombre)}
                    </h3>
                </div>

                <div className={styles["routes-container"]}>
                    {ubicacionActual ? (
                        <>
                            <p className={styles["section-label"]}>{t("viaje.titulo")}</p>
                            {opciones.length > 0 ? (
                                opciones.map((opcion, i) => (
                                    <OpcionViaje
                                        key={`${opcion.lineaId}_${opcion.direccion}`}
                                        opcion={opcion}
                                        ruta={rutaPorId(opcion.lineaId)}
                                        esMejor={i === 0}
                                        seleccionada={opcionSeleccionada?.lineaId === opcion.lineaId && opcionSeleccionada?.direccion === opcion.direccion}
                                        verOpcion={verOpcion}
                                    />
                                ))
                            ) : (
                                <p className={styles["empty-message"]}>{t("viaje.sinOpciones")}</p>
                            )}
                        </>
                    ) : (
                        <>
                            <p className={styles.hint}>{t("viaje.consejoOrigen")}</p>
                            <LineasCercanas ids={cercanasDestino} rutas={rutas} rutasActivas={rutasActivas} toggleRuta={toggleRuta} />
                        </>
                    )}
                </div>

                <div className={styles["popup-actions"]}>
                    <button type="button" className={styles["link-button"]} onClick={usarDestinoComoOrigen}>
                        <User size={13} /> {t("radar.usarComoOrigen")}
                    </button>
                </div>
            </div>
        </div>
    );
};

/** Contenido del popup del punto de partida. */
const OrigenPopup = ({ ubicacion, cercanasOrigen, rutas, rutasActivas, toggleRuta }) => {
    const { t } = useTranslation();
    return (
        <div className={styles["popup-container"]}>
            <div className={styles["popup-body"]}>
                <div className={styles["popup-header"]}>
                    <h3 className={styles["popup-title"]}>
                        <User size={18} color="var(--primary)" />
                        {ubicacion.nombre ? nombreCorto(ubicacion.nombre) : t("radar.tuUbicacion")}
                    </h3>
                </div>
                <div className={styles["routes-container"]}>
                    <LineasCercanas ids={cercanasOrigen} rutas={rutas} rutasActivas={rutasActivas} toggleRuta={toggleRuta} />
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

/** Encuadra el mapa para mostrar dónde subir y dónde bajar. */
const EncuadreOpcion = ({ opcion }) => {
    const map = useMap();
    useEffect(() => {
        if (!opcion) return;
        map.closePopup();
        map.flyToBounds([opcion.puntoSubida, opcion.puntoBajada], {
            padding: [60, 60], duration: MAP_CONSTANTS.DURACION_ANIMACION
        });
    }, [opcion, map]);
    return null;
};

const userIconHtml = renderToString(
    <div className={styles["user-marker"]}><User size={20} strokeWidth={2.5} /></div>
);
const iconoUsuario = L.divIcon({ className: "", html: userIconHtml, iconSize: [36, 36], iconAnchor: [18, 18] });

const Map = ({
    children, center, zoom = 13, minZoom, maxZoom, maxBounds, className,
    ubicacionBuscada, ubicacionActual, setUbicacionActual,
    cercanasOrigen, cercanasDestino, opcionesViaje, opcionSeleccionada, verOpcion, usarDestinoComoOrigen,
    rutas, rutasActivas, toggleRuta, paraderos, favoritos, toggleFavorito, ...props
}) => {
    const { t } = useTranslation();
    const comunes = { rutas, rutasActivas, toggleRuta };

    return (
        <MapContainer
            center={center} maxBoundsViscosity={1.0} maxBounds={maxBounds} zoom={zoom}
            minZoom={minZoom} maxZoom={maxZoom} className={clsx(className, styles.map)}
            zoomControl={false} {...props}
        >
            <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />

            <CameraController ubicacionBuscada={ubicacionBuscada} />
            <EncuadreOpcion opcion={opcionSeleccionada} />

            {ubicacionActual && (
                <Marker position={ubicacionActual.coordenadas} icon={iconoUsuario}>
                    <Popup minWidth={280}>
                        <OrigenPopup ubicacion={ubicacionActual} cercanasOrigen={cercanasOrigen} {...comunes} />
                    </Popup>
                </Marker>
            )}

            {ubicacionBuscada && (
                <Marker position={ubicacionBuscada.coordenadas}>
                    <Popup minWidth={290}>
                        <DestinoPopup
                            ubicacion={ubicacionBuscada}
                            ubicacionActual={ubicacionActual}
                            opcionesViaje={opcionesViaje}
                            opcionSeleccionada={opcionSeleccionada}
                            verOpcion={verOpcion}
                            cercanasDestino={cercanasDestino}
                            usarDestinoComoOrigen={usarDestinoComoOrigen}
                            {...comunes}
                        />
                    </Popup>
                </Marker>
            )}

            {opcionSeleccionada && (
                <>
                    <CircleMarker center={opcionSeleccionada.puntoSubida} radius={8} pathOptions={{ color: "#16a34a", fillColor: "#16a34a", fillOpacity: 0.9 }}>
                        <Tooltip permanent direction="top">{t("viaje.subida")}</Tooltip>
                    </CircleMarker>
                    <CircleMarker center={opcionSeleccionada.puntoBajada} radius={8} pathOptions={{ color: "#dc2626", fillColor: "#dc2626", fillOpacity: 0.9 }}>
                        <Tooltip permanent direction="top">{t("viaje.bajada")}</Tooltip>
                    </CircleMarker>
                </>
            )}

            <TransportLayers rutas={rutas} rutasActivas={rutasActivas} />
            <BusStopsLayer paraderos={paraderos} favoritos={favoritos} toggleFavorito={toggleFavorito} {...comunes} />

            {children}
            <MapControls setUbicacionActual={setUbicacionActual} />
        </MapContainer>
    );
};

export default Map;
