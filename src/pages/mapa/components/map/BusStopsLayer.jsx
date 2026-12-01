// src/pages/mapa/components/map/BusStopsLayer.jsx

import { Marker, Popup } from "react-leaflet";
import { useTranslation } from "react-i18next";
import L from "leaflet";
import { Star, User, MapPin } from "lucide-react";
import styles from "./BusStopsLayer.module.css";
import LineaToggles from "../lineas/LineaToggles";
import { ICONOS, svgIcono } from "../../../../utils/iconos";

const iconoParadero = L.divIcon({
    className: "", // vacío para que Leaflet no agregue su fondo blanco por defecto
    html: `<div class="${styles["bus-stop-marker"]}">${svgIcono(ICONOS.busFront, { size: 18, strokeWidth: 2.5 })}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
});

const BusStopsLayer = ({ paraderos, favoritos, toggleFavorito, rutas, rutasActivas, toggleRuta, onElegirPunto }) => {
    const { t } = useTranslation();

    return paraderos.map((paradero) => {
        if (!paradero.coordenadas) return null;
        const posicion = [paradero.coordenadas.latitude, paradero.coordenadas.longitude];
        const esFavorito = favoritos.includes(paradero.id);
        const lineasQuePasan = rutas.filter((ruta) => paradero.lineasIds?.includes(ruta.id));
        const lugar = { nombre: paradero.nombre, coordenadas: posicion };

        return (
            <Marker key={paradero.id} position={posicion} icon={iconoParadero} title={paradero.nombre}>
                <Popup minWidth={260} maxWidth={300}>
                    <div className={styles["popup-container"]}>
                        {paradero.imagen && (
                            <img src={paradero.imagen} alt={paradero.nombre} className={styles["popup-image"]} loading="lazy" />
                        )}
                        <div className={styles["popup-body"]}>
                            <div className={styles["popup-header"]}>
                                <div>
                                    <h3 className={styles["popup-title"]}>{paradero.nombre}</h3>
                                    {paradero.direccion && <p className={styles["popup-address"]}>{paradero.direccion}</p>}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => toggleFavorito(paradero.id)}
                                    className={styles["star-button"]}
                                    aria-pressed={esFavorito}
                                    aria-label={t(esFavorito ? "paradero.quitarFavorito" : "paradero.guardarFavorito")}
                                    title={t(esFavorito ? "paradero.quitarFavorito" : "paradero.guardarFavorito")}
                                >
                                    <Star fill={esFavorito ? "#f5b301" : "none"} color={esFavorito ? "#f5b301" : "var(--muted)"} size={22} />
                                </button>
                            </div>

                            <div className={styles.acciones}>
                                <button type="button" onClick={() => onElegirPunto("origen", posicion, lugar.nombre)}>
                                    <User size={14} /> {t("radar.usarComoOrigen")}
                                </button>
                                <button type="button" onClick={() => onElegirPunto("destino", posicion, lugar.nombre)}>
                                    <MapPin size={14} /> {t("viaje.irHastaAqui")}
                                </button>
                            </div>

                            {lineasQuePasan.length > 0 && (
                                <div className={styles["routes-container"]}>
                                    <h4 className={styles["routes-title"]}>{t("paradero.lineasQuePasan")}</h4>
                                    {lineasQuePasan.map((ruta) => (
                                        <div key={ruta.id} className={styles["route-item"]}>
                                            <span className={styles["linea-chip"]} style={{ backgroundColor: ruta.ida.color }}>{ruta.nombre}</span>
                                            <div className={styles["route-toggles"]}>
                                                <LineaToggles ruta={ruta} rutasActivas={rutasActivas} toggleRuta={toggleRuta} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </Popup>
            </Marker>
        );
    });
};

export default BusStopsLayer;
