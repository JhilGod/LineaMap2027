// src/pages/mapa/components/map/TransportLayers.jsx

import { Polyline, Popup } from "react-leaflet";
import { useTranslation } from "react-i18next";
import { formatearPesos } from "../../../../utils/tarifa";
import styles from "./TransportLayers.module.css"; // Importamos la animación

/**
 * @backend-dev Componente visual de líneas animadas.
 */
const TransportLayers = ({ rutas, rutasActivas }) => {
    const { t } = useTranslation();
    return (
        <>
            {rutas.map((ruta) => {
                const isIdaActiva = rutasActivas.includes(`${ruta.id}_ida`);
                const isVueltaActiva = rutasActivas.includes(`${ruta.id}_vuelta`);

                return (
                    <div key={ruta.id}>
                        {/* RENDERIZADO DE IDA */}
                        {isIdaActiva && ruta.ida.coordenadas && ruta.ida.coordenadas.length > 0 && (
                            <>
                                {/* Línea Base (Semi-transparente para ver la ruta completa) */}
                                <Polyline 
                                    positions={ruta.ida.coordenadas} 
                                    color={ruta.ida.color} 
                                    weight={6} 
                                    opacity={0.3} 
                                />
                                {/* Línea de Dirección (Guiones animados superpuestos) */}
                                <Polyline 
                                    positions={ruta.ida.coordenadas} 
                                    color={ruta.ida.color} 
                                    weight={6} 
                                    opacity={1} 
                                    dashArray="15, 15" 
                                    className={styles["route-flow"]}
                                >
                                    <Popup>
                                        <div style={{ fontFamily: "inherit", textAlign: "center" }}>
                                            <b style={{ color: ruta.ida.color, fontSize: "14px" }}>{ruta.nombre} ({t("comun.ida")})</b>
                                            <br/><br/>
                                            <span style={{ fontSize: "13px" }}>{t("tarifa.diurna")}: {formatearPesos(ruta.tarifaDia)}</span><br/>
                                            <span style={{ fontSize: "13px" }}>{t("tarifa.nocturna")}: {formatearPesos(ruta.tarifaNoche)}</span>
                                        </div>
                                    </Popup>
                                </Polyline>
                            </>
                        )}

                        {/* RENDERIZADO DE VUELTA */}
                        {isVueltaActiva && ruta.vuelta.coordenadas && ruta.vuelta.coordenadas.length > 0 && (
                            <>
                                <Polyline 
                                    positions={ruta.vuelta.coordenadas} 
                                    color={ruta.vuelta.color} 
                                    weight={6} 
                                    opacity={0.3} 
                                />
                                <Polyline 
                                    positions={ruta.vuelta.coordenadas} 
                                    color={ruta.vuelta.color} 
                                    weight={6} 
                                    opacity={1} 
                                    dashArray="15, 15" 
                                    className={styles["route-flow"]}
                                >
                                    <Popup>
                                        <div style={{ fontFamily: "inherit", textAlign: "center" }}>
                                            <b style={{ color: ruta.vuelta.color, fontSize: "14px" }}>{ruta.nombre} ({t("comun.vuelta")})</b>
                                            <br/><br/>
                                            <span style={{ fontSize: "13px" }}>{t("tarifa.diurna")}: {formatearPesos(ruta.tarifaDia)}</span><br/>
                                            <span style={{ fontSize: "13px" }}>{t("tarifa.nocturna")}: {formatearPesos(ruta.tarifaNoche)}</span>
                                        </div>
                                    </Popup>
                                </Polyline>
                            </>
                        )}
                    </div>
                );
            })}
        </>
    );
};

export default TransportLayers;