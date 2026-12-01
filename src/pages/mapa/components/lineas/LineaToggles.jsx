// src/pages/mapa/components/lineas/LineaToggles.jsx
//
// Interruptores para mostrar u ocultar la ida y la vuelta de una línea.
// Se usa en los popups del mapa, en los paraderos y en el menú lateral.

import { useTranslation } from "react-i18next";
import styles from "./LineaToggles.module.css";

const LineaToggles = ({ ruta, rutasActivas, toggleRuta }) => {
    const { t } = useTranslation();
    const tramos = ["ida", "vuelta"].filter((d) => ruta[d].coordenadas);

    if (tramos.length === 0) {
        return <p className={styles["sin-recorrido"]}>{t("comun.sinRecorrido")}</p>;
    }

    return tramos.map((direccion) => (
        <div key={direccion} className={styles["toggle-row"]}>
            <div className={styles["toggle-label"]}>
                <div className={styles["color-dot"]} style={{ backgroundColor: ruta[direccion].color }} />
                {t(`comun.${direccion}`)}
            </div>
            <label className={styles.switch} onClick={(e) => e.stopPropagation()}>
                <input
                    type="checkbox"
                    checked={rutasActivas.includes(`${ruta.id}_${direccion}`)}
                    onChange={() => toggleRuta(ruta.id, direccion)}
                />
                <span className={styles.slider}></span>
            </label>
        </div>
    ));
};

export default LineaToggles;
