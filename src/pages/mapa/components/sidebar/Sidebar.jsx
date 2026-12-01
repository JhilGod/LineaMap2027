// src/pages/mapa/components/sidebar/Sidebar.jsx
//
// Menú lateral: lista de líneas (con buscador) y paraderos favoritos.

import { useEffect, useState } from "react";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { X, Star, MapPin, Search } from "lucide-react";
import Button from "../../../../components/button/Button";
import Logo from "../../../../components/Logo/Logo";
import styles from "./Sidebar.module.css";
import { ANIMATION_SVG, BUTTON_ANIMATION, BUTTON_RADIUS, BUTTON_SIZE, BUTTON_TYPE, SIZE_SVG } from "../../../../components/button/Button.constants";
import LineaToggles from "../lineas/LineaToggles";
import { formatearPesos, tarifaActual } from "../../../../utils/tarifa";

const normalizar = (texto) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const Sidebar = ({
    toggleSidebar, rutas, rutasActivas, toggleRuta,
    paraderos, favoritos, toggleFavorito, setUbicacionBuscada
}) => {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState("lineas");
    const [filtro, setFiltro] = useState("");

    // Cerrar con la tecla Escape
    useEffect(() => {
        const alPresionar = (e) => e.key === "Escape" && toggleSidebar();
        window.addEventListener("keydown", alPresionar);
        return () => window.removeEventListener("keydown", alPresionar);
    }, [toggleSidebar]);

    const paraderosFavoritos = paraderos.filter((p) => favoritos.includes(p.id));
    const rutasFiltradas = filtro
        ? rutas.filter((r) => normalizar(r.nombre).includes(normalizar(filtro)))
        : rutas;

    const irAlParadero = (paradero) => {
        setUbicacionBuscada({
            nombre: paradero.nombre,
            coordenadas: [paradero.coordenadas.latitude, paradero.coordenadas.longitude]
        });
        toggleSidebar();
    };

    return (
        <div className={styles.container} onClick={toggleSidebar}>
            <aside className={styles.sidebar} onClick={(e) => e.stopPropagation()} aria-label={t("navbar.menu")}>
                <div className={styles.cabecera}>
                    <Logo />
                    <Button
                        svgLucide={X}
                        buttonSize={BUTTON_SIZE.AUTO}
                        buttonType={BUTTON_TYPE.GHOST}
                        buttonAnimation={BUTTON_ANIMATION.SCALE}
                        buttonRadius={BUTTON_RADIUS.ROUND}
                        svgSize={SIZE_SVG.MEDIUM}
                        svgAnimation={ANIMATION_SVG.ROTATE}
                        onClick={toggleSidebar}
                        aria-label={t("sidebar.cerrar")}
                        title={t("sidebar.cerrar")}
                    />
                </div>

                <div className={styles["sidebar-tabs"]} role="tablist">
                    <button
                        role="tab" aria-selected={activeTab === "lineas"}
                        className={clsx(styles["tab-btn"], activeTab === "lineas" && styles["active-tab"])}
                        onClick={() => setActiveTab("lineas")}
                    >
                        {t("sidebar.lineas")} <span className={styles.contador}>{rutas.length}</span>
                    </button>
                    <button
                        role="tab" aria-selected={activeTab === "favs"}
                        className={clsx(styles["tab-btn"], activeTab === "favs" && styles["active-tab"])}
                        onClick={() => setActiveTab("favs")}
                    >
                        {t("sidebar.favoritos")} <span className={styles.contador}>{paraderosFavoritos.length}</span>
                    </button>
                </div>

                {activeTab === "lineas" && (
                    <label className={styles.buscador}>
                        <Search size={16} />
                        <input
                            type="search"
                            value={filtro}
                            onChange={(e) => setFiltro(e.target.value)}
                            placeholder={t("sidebar.buscarLinea")}
                            aria-label={t("sidebar.buscarLinea")}
                        />
                    </label>
                )}

                <div className={styles.content}>
                    {activeTab === "lineas" && (
                        rutasFiltradas.length === 0 ? (
                            <p className={styles["empty-message"]}>{t("sidebar.sinResultados")}</p>
                        ) : (
                            rutasFiltradas.map((ruta) => {
                                const tarifa = tarifaActual(ruta);
                                return (
                                    <div key={ruta.id} className={styles["line-control-card"]}>
                                        <div className={styles["line-control-header"]}>
                                            <span className={styles["linea-chip"]} style={{ backgroundColor: ruta.ida.color }}>{ruta.nombre}</span>
                                            <span className={styles.tarifa}>
                                                {formatearPesos(tarifa.monto)}
                                                <small>{t(tarifa.nocturna ? "tarifa.nocturna" : "tarifa.diurna")}</small>
                                            </span>
                                        </div>
                                        <LineaToggles ruta={ruta} rutasActivas={rutasActivas} toggleRuta={toggleRuta} />
                                    </div>
                                );
                            })
                        )
                    )}

                    {activeTab === "favs" && (
                        paraderosFavoritos.length === 0 ? (
                            <p className={styles["empty-message"]}>{t("sidebar.sinFavoritos")}</p>
                        ) : (
                            paraderosFavoritos.map((paradero) => (
                                <div
                                    key={paradero.id}
                                    className={clsx(styles["line-control-card"], styles["clickable-card"])}
                                    onClick={() => irAlParadero(paradero)}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => e.key === "Enter" && irAlParadero(paradero)}
                                >
                                    <div className={styles["fav-card-header"]}>
                                        <div className={styles["fav-title-box"]}>
                                            <strong className={styles["fav-title"]}>
                                                <MapPin size={16} /> {paradero.nombre}
                                            </strong>
                                            <span className={styles["fav-address"]}>{paradero.direccion}</span>
                                        </div>
                                        <button
                                            type="button"
                                            className={styles["star-button"]}
                                            aria-label={t("paradero.quitarFavorito")}
                                            title={t("paradero.quitarFavorito")}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                toggleFavorito(paradero.id);
                                            }}
                                        >
                                            <Star fill="#f5b301" color="#f5b301" size={22} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )
                    )}
                </div>
            </aside>
        </div>
    );
};

export default Sidebar;
