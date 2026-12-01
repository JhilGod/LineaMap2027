// src/pages/mapa/components/panel-viaje/OpcionViaje.jsx
//
// Tarjeta de una opción de viaje: qué línea tomar, en qué sentido, cuánto
// caminar, cuánto viajar y la tarifa actual.

import { useTranslation } from "react-i18next";
import clsx from "clsx";
import { Sparkles, Footprints, Navigation, Eye } from "lucide-react";
import styles from "./PanelViaje.module.css";
import { formatearDistancia } from "../../../../utils/planificador";
import { tarifaActual, formatearPesos } from "../../../../utils/tarifa";

const OpcionViaje = ({ opcion, ruta, esMejor, seleccionada, verOpcion }) => {
    const { t, i18n } = useTranslation();
    if (!ruta) return null;

    const tarifa = tarifaActual(ruta);
    const color = ruta[opcion.direccion].color;
    const d = (m) => formatearDistancia(m, i18n.language);

    return (
        <article className={clsx(styles.opcion, seleccionada && styles["opcion-activa"])}>
            <div className={styles["opcion-encabezado"]}>
                <span className={styles["linea-chip"]} style={{ backgroundColor: color }}>{ruta.nombre}</span>
                <span className={styles.sentido}>{t(`comun.${opcion.direccion}`)}</span>
                {esMejor && (
                    <span className={styles.mejor}><Sparkles size={12} /> {t("viaje.mejorOpcion")}</span>
                )}
            </div>

            <ol className={styles.pasos}>
                <li><Footprints size={14} /> {t("viaje.caminaHasta", { distancia: d(opcion.caminarOrigen) })}</li>
                <li><Navigation size={14} /> {t("viaje.viaja", { distancia: d(opcion.distanciaViaje) })}</li>
                <li><Footprints size={14} /> {t("viaje.caminaDesde", { distancia: d(opcion.caminarDestino) })}</li>
            </ol>

            <div className={styles["opcion-pie"]}>
                <span className={styles.tarifa}>
                    {t("tarifa.ahora")}: <strong>{formatearPesos(tarifa.monto)}</strong>
                    <span className={styles["tarifa-tipo"]}>{t(tarifa.nocturna ? "tarifa.nocturna" : "tarifa.diurna")}</span>
                </span>
                <button type="button" className={styles["boton-texto"]} onClick={() => verOpcion(opcion)}>
                    <Eye size={14} /> {t("viaje.verEnMapa")}
                </button>
            </div>
        </article>
    );
};

export default OpcionViaje;
