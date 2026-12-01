// src/pages/mapa/components/map/Map.jsx

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, Tooltip, useMap, useMapEvents } from "react-leaflet";
import { useTranslation } from "react-i18next";
import L from "leaflet";
import clsx from "clsx";
import styles from "./Map.module.css";
import MapControls from "./MapControls";
import TransportLayers from "./TransportLayers";
import BusStopsLayer from "./BusStopsLayer";
import { MAP_CONSTANTS } from "./Map.constants";
import { MapPin, User } from "lucide-react";
import { ICONOS, svgIcono } from "../../../../utils/iconos";

const iconoOrigen = L.divIcon({
    className: "",
    html: `<div class="${styles["marcador-origen"]}">${svgIcono(ICONOS.user, { size: 18, strokeWidth: 2.5 })}</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
});

const iconoDestino = L.divIcon({
    className: "",
    html: `<div class="${styles["marcador-destino"]}">${svgIcono(ICONOS.mapPin, { size: 18, strokeWidth: 2.5 })}</div>`,
    iconSize: [34, 42],
    iconAnchor: [17, 42],
});

/** Mueve la cámara cada vez que cambia el "foco" (búsqueda, GPS, favorito). */
const ControladorCamara = ({ foco }) => {
    const map = useMap();
    useEffect(() => {
        if (!foco?.coordenadas) return;
        map.flyTo(foco.coordenadas, Math.max(map.getZoom(), MAP_CONSTANTS.ZOOM_BUSQUEDA), {
            duration: MAP_CONSTANTS.DURACION_ANIMACION,
        });
    }, [foco, map]);
    return null;
};

/**
 * Encuadra el mapa para mostrar el viaje completo (origen, subida, bajada y
 * destino) sin que quede tapado por el panel.
 */
const EncuadreOpcion = ({ opcion, origen, destino }) => {
    const map = useMap();
    useEffect(() => {
        if (!opcion) return;
        map.closePopup();
        const esCelular = window.matchMedia("(max-width: 767px)").matches;
        const puntos = [origen, opcion.puntoSubida, opcion.puntoBajada, destino].filter(Boolean);
        map.flyToBounds(puntos, {
            paddingTopLeft: esCelular ? [30, 100] : [430, 100],
            paddingBottomRight: esCelular ? [30, 200] : [60, 60],
            duration: MAP_CONSTANTS.DURACION_ANIMACION,
        });
        // Solo se reencuadra al elegir otra opción, no cuando cambian los puntos
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [opcion, map]);
    return null;
};

/** Menú al mantener presionado (celular) o clic derecho (computador). */
const MenuPunto = ({ onElegirPunto }) => {
    const { t } = useTranslation();
    const [punto, setPunto] = useState(null);

    useMapEvents({
        contextmenu: (e) => setPunto([e.latlng.lat, e.latlng.lng]),
    });

    if (!punto) return null;

    const elegir = (tipo) => {
        onElegirPunto(tipo, punto);
        setPunto(null);
    };

    return (
        <Popup position={punto} eventHandlers={{ remove: () => setPunto(null) }} closeButton={false}>
            <div className={styles["menu-punto"]}>
                <button type="button" onClick={() => elegir("origen")}>
                    <User size={16} /> {t("radar.usarComoOrigen")}
                </button>
                <button type="button" onClick={() => elegir("destino")}>
                    <MapPin size={16} /> {t("viaje.irHastaAqui")}
                </button>
            </div>
        </Popup>
    );
};

const Map = ({
    center, zoom = 13, minZoom, maxZoom, maxBounds, className,
    foco, ubicacionActual, ubicacionBuscada, opcionSeleccionada,
    onElegirPunto, onUbicar, onClickPunto,
    rutas, rutasActivas, toggleRuta, paraderos, favoritos, toggleFavorito,
}) => {
    const { t } = useTranslation();

    return (
        <MapContainer
            center={center} maxBoundsViscosity={1.0} maxBounds={maxBounds} zoom={zoom}
            minZoom={minZoom} maxZoom={maxZoom} className={clsx(className, styles.map)}
            zoomControl={false}
        >
            <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />

            <ControladorCamara foco={foco} />
            <EncuadreOpcion opcion={opcionSeleccionada} origen={ubicacionActual?.coordenadas} destino={ubicacionBuscada?.coordenadas} />
            <MenuPunto onElegirPunto={onElegirPunto} />

            <TransportLayers rutas={rutas} rutasActivas={rutasActivas} />
            <BusStopsLayer
                paraderos={paraderos} favoritos={favoritos} toggleFavorito={toggleFavorito}
                rutas={rutas} rutasActivas={rutasActivas} toggleRuta={toggleRuta}
                onElegirPunto={onElegirPunto}
            />

            {ubicacionActual && (
                <Marker
                    position={ubicacionActual.coordenadas} icon={iconoOrigen} zIndexOffset={1000}
                    title={ubicacionActual.nombre || t("radar.tuUbicacion")}
                    eventHandlers={{ click: onClickPunto }}
                />
            )}

            {ubicacionBuscada && (
                <Marker
                    position={ubicacionBuscada.coordenadas} icon={iconoDestino} zIndexOffset={1000}
                    title={ubicacionBuscada.nombre}
                    eventHandlers={{ click: onClickPunto }}
                />
            )}

            {opcionSeleccionada && (
                <>
                    <CircleMarker center={opcionSeleccionada.puntoSubida} radius={8} pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#16a34a", fillOpacity: 1 }}>
                        <Tooltip permanent direction="top" offset={[0, -8]}>{t("viaje.subida")}</Tooltip>
                    </CircleMarker>
                    <CircleMarker center={opcionSeleccionada.puntoBajada} radius={8} pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#dc2626", fillOpacity: 1 }}>
                        <Tooltip permanent direction="top" offset={[0, -8]}>{t("viaje.bajada")}</Tooltip>
                    </CircleMarker>
                </>
            )}

            <MapControls onUbicar={onUbicar} />
        </MapContainer>
    );
};

export default Map;
