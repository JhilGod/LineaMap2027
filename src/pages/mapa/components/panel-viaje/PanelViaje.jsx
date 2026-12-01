// src/pages/mapa/components/panel-viaje/PanelViaje.jsx
//
// Panel "Cómo llegar": muestra el punto de partida, el destino y las líneas
// recomendadas. En computador es una tarjeta flotante a la izquierda; en
// celular es un panel que sube desde abajo y se puede contraer.

import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import clsx from "clsx";
import { X, ArrowUpDown, LocateFixed, ChevronUp, ChevronDown, Info, AlertTriangle } from "lucide-react";
import styles from "./PanelViaje.module.css";
import OpcionViaje from "./OpcionViaje";
import LineasCercanas from "./LineasCercanas";

/** Máximo de opciones de viaje que se muestran. */
const MAX_OPCIONES = 5;

const nombreCorto = (nombre) => (nombre ? nombre.split(",")[0] : "");

const PanelViaje = ({
    ubicacionActual, ubicacionBuscada,
    opcionesViaje, opcionSeleccionada, verOpcion,
    cercanasOrigen, cercanasDestino,
    rutas, rutasActivas, toggleRuta,
    onUsarMiUbicacion, buscandoGps, errorGps,
    onIntercambiar, onCerrar,
    expandido, setExpandido, onAltura,
}) => {
    const { t } = useTranslation();
    const ref = useRef(null);

    // Informa la altura del panel (solo en celular) para subir los controles del mapa
    useEffect(() => {
        const panel = ref.current;
        if (!panel || !onAltura) return;
        const esCelular = window.matchMedia("(max-width: 767px)");
        const medir = () => onAltura(esCelular.matches ? panel.offsetHeight : 0);
        const observador = new ResizeObserver(medir);
        observador.observe(panel);
        esCelular.addEventListener("change", medir);
        return () => {
            observador.disconnect();
            esCelular.removeEventListener("change", medir);
            onAltura(0);
        };
    }, [onAltura]);

    const opciones = (opcionesViaje || []).slice(0, MAX_OPCIONES);
    const rutaPorId = (id) => rutas.find((r) => r.id === id);
    const hayAmbos = Boolean(ubicacionActual && ubicacionBuscada);

    return (
        <section ref={ref} className={clsx(styles.panel, !expandido && styles.contraido)} aria-label={t("viaje.titulo")}>
            <button
                type="button"
                className={styles.asa}
                onClick={() => setExpandido(!expandido)}
                aria-expanded={expandido}
                aria-label={expandido ? t("viaje.contraer") : t("viaje.expandir")}
            >
                <span className={styles["asa-barra"]} />
            </button>

            <header className={styles.encabezado}>
                <h2 className={styles.titulo}>{t("viaje.titulo")}</h2>
                {hayAmbos && (
                    <span className={styles.resumen}>{t("viaje.opciones", { count: opciones.length })}</span>
                )}
                <button
                    type="button"
                    className={clsx(styles["boton-icono"], styles["solo-celular"])}
                    onClick={() => setExpandido(!expandido)}
                    aria-label={expandido ? t("viaje.contraer") : t("viaje.expandir")}
                >
                    {expandido ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
                </button>
                <button type="button" className={styles["boton-icono"]} onClick={onCerrar} aria-label={t("viaje.cerrar")}>
                    <X size={18} />
                </button>
            </header>

            <div className={styles.puntos}>
                <div className={styles.punto}>
                    <span className={clsx(styles.marca, styles["marca-origen"])} aria-hidden="true" />
                    <div className={styles["punto-texto"]}>
                        <span className={styles["punto-etiqueta"]}>{t("viaje.desde")}</span>
                        {ubicacionActual ? (
                            <span className={styles["punto-nombre"]}>
                                {ubicacionActual.nombre ? nombreCorto(ubicacionActual.nombre) : t("radar.tuUbicacion")}
                            </span>
                        ) : (
                            <button type="button" className={styles["boton-gps"]} onClick={onUsarMiUbicacion} disabled={buscandoGps}>
                                <LocateFixed size={14} />
                                {buscandoGps ? t("viaje.buscandoGps") : t("viaje.usarMiUbicacion")}
                            </button>
                        )}
                    </div>
                </div>

                <div className={styles.punto}>
                    <span className={clsx(styles.marca, styles["marca-destino"])} aria-hidden="true" />
                    <div className={styles["punto-texto"]}>
                        <span className={styles["punto-etiqueta"]}>{t("viaje.hasta")}</span>
                        {ubicacionBuscada ? (
                            <span className={styles["punto-nombre"]}>{nombreCorto(ubicacionBuscada.nombre)}</span>
                        ) : (
                            <span className={styles["punto-vacio"]}>{t("viaje.elegirDestino")}</span>
                        )}
                    </div>
                </div>

                <button
                    type="button"
                    className={clsx(styles["boton-icono"], styles.intercambiar)}
                    onClick={onIntercambiar}
                    disabled={!ubicacionActual && !ubicacionBuscada}
                    aria-label={t("viaje.intercambiar")}
                    title={t("viaje.intercambiar")}
                >
                    <ArrowUpDown size={16} />
                </button>
            </div>

            <div className={styles.contenido}>
                {errorGps && (
                    <p className={styles.error}><AlertTriangle size={14} /> {t("viaje.errorGps")}</p>
                )}

                {hayAmbos ? (
                    opciones.length > 0 ? (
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
                        <p className={styles.vacio}>{t("viaje.sinOpciones")}</p>
                    )
                ) : (
                    <>
                        <p className={styles.consejo}>
                            <Info size={14} /> {ubicacionBuscada ? t("viaje.consejoOrigen") : t("viaje.consejoMapa")}
                        </p>
                        <LineasCercanas
                            ids={ubicacionBuscada ? cercanasDestino : cercanasOrigen}
                            rutas={rutas} rutasActivas={rutasActivas} toggleRuta={toggleRuta}
                        />
                    </>
                )}
            </div>
        </section>
    );
};

export default PanelViaje;
