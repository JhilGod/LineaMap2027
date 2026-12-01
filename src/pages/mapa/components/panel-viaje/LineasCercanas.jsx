// src/pages/mapa/components/panel-viaje/LineasCercanas.jsx
//
// Lista de líneas que pasan cerca de un punto, con interruptores para
// mostrarlas en el mapa.

import { useTranslation } from "react-i18next";
import styles from "./PanelViaje.module.css";
import LineaToggles from "../lineas/LineaToggles";
import { MAP_CONSTANTS } from "../map/Map.constants";

const LineasCercanas = ({ ids, rutas, rutasActivas, toggleRuta }) => {
    const { t } = useTranslation();
    const lineas = rutas.filter((r) => ids.includes(r.id));

    if (lineas.length === 0) {
        return <p className={styles.vacio}>{t("radar.sinCercanas", { metros: MAP_CONSTANTS.RADIO_BUSQUEDA })}</p>;
    }

    return (
        <>
            <h3 className={styles.subtitulo}>{t("radar.cercanas")}</h3>
            {lineas.map((ruta) => (
                <div key={ruta.id} className={styles["linea-cercana"]}>
                    <span className={styles["linea-chip"]} style={{ backgroundColor: ruta.ida.color }}>{ruta.nombre}</span>
                    <div className={styles["linea-toggles"]}>
                        <LineaToggles ruta={ruta} rutasActivas={rutasActivas} toggleRuta={toggleRuta} />
                    </div>
                </div>
            ))}
        </>
    );
};

export default LineasCercanas;
