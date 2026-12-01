// src/pages/mapa/components/map/TransportLayers.jsx
//
// Dibuja en el mapa los tramos (ida/vuelta) activados por el usuario:
// una línea base semitransparente y encima guiones animados que indican el sentido.

import { Fragment } from "react";
import { Polyline, Popup } from "react-leaflet";
import { useTranslation } from "react-i18next";
import { formatearPesos } from "../../../../utils/tarifa";
import styles from "./TransportLayers.module.css";

const Tramo = ({ ruta, direccion }) => {
    const { t } = useTranslation();
    const { coordenadas, color } = ruta[direccion];

    return (
        <>
            <Polyline positions={coordenadas} pathOptions={{ color, weight: 7, opacity: 0.3 }} />
            <Polyline positions={coordenadas} pathOptions={{ color, weight: 5, opacity: 1, dashArray: "14 14", className: styles["route-flow"] }}>
                <Popup>
                    <div className={styles.popup}>
                        <strong style={{ color }}>{ruta.nombre}</strong>
                        <span className={styles.sentido}>{t(`comun.${direccion}`)}</span>
                        <dl className={styles.tarifas}>
                            <dt>{t("tarifa.diurna")}</dt><dd>{formatearPesos(ruta.tarifaDia)}</dd>
                            <dt>{t("tarifa.nocturna")}</dt><dd>{formatearPesos(ruta.tarifaNoche)}</dd>
                        </dl>
                    </div>
                </Popup>
            </Polyline>
        </>
    );
};

const TransportLayers = ({ rutas, rutasActivas }) =>
    rutas.map((ruta) => (
        <Fragment key={ruta.id}>
            {["ida", "vuelta"].map((direccion) =>
                rutasActivas.includes(`${ruta.id}_${direccion}`) && ruta[direccion].coordenadas ? (
                    <Tramo key={direccion} ruta={ruta} direccion={direccion} />
                ) : null
            )}
        </Fragment>
    ));

export default TransportLayers;
