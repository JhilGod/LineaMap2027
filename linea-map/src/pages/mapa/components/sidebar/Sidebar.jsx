// src/pages/mapa/components/sidebar/Sidebar.jsx

import { useState } from "react";
import clsx from "clsx";
import { X, Star, MapPin, BusFront } from "lucide-react";
import Button from "../../../../components/button/Button";
import Logo from "../../../../components/Logo/Logo";
import styles from "./Sidebar.module.css";
import { ANIMATION_SVG, BUTTON_ANIMATION, BUTTON_RADIUS, BUTTON_SIZE, BUTTON_TYPE, SIZE_SVG } from "../../../../components/button/Button.constants";
import HBox from "./components/container/HBox";
import VBox from "./components/container/VBox";

/**
 * @backend-dev Componente del Menú Lateral.
 */
const Sidebar = ({ 
    toggleSidebar, rutas, rutasActivas, toggleRuta, 
    paraderos, favoritos, toggleFavorito, setUbicacionBuscada 
}) => {
    const [activeTab, setActiveTab] = useState("lineas");
    const paraderosFavoritos = paraderos.filter(p => favoritos.includes(p.id));

    const irAlParadero = (paradero) => {
        setUbicacionBuscada({
            nombre: paradero.nombre,
            coordenadas: [paradero.coordenadas.latitude, paradero.coordenadas.longitude]
        });
        toggleSidebar(); 
    };

    return (
        <div className={styles.container} onClick={toggleSidebar}>
            <aside className={styles.sidebar} onClick={(e) => e.stopPropagation()}>
                <VBox gap={20} className={styles.content}>
                    <HBox justify="space-between">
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
                        />
                    </HBox>

                    <div className={styles["sidebar-tabs"]}>
                        <button 
                            className={clsx(styles["tab-btn"], activeTab === "lineas" && styles["active-tab"])}
                            onClick={() => setActiveTab("lineas")}
                        >
                            Líneas
                        </button>
                        <button 
                            className={clsx(styles["tab-btn"], activeTab === "favs" && styles["active-tab"])}
                            onClick={() => setActiveTab("favs")}
                        >
                            Favoritos
                        </button>
                    </div>
                    
                    <div className={styles.content}>
                        {activeTab === "lineas" && rutas.map((ruta) => (
                            <div key={ruta.id} className={styles["line-control-card"]}>
                                <div className={styles["line-control-header"]}>
                                    <BusFront size={18} color="var(--primary)"/> {ruta.nombre}
                                </div>
                                <hr className={styles.divider} />
                                
                                {ruta.ida.coordenadas && (
                                    <div className={styles["toggle-row"]}>
                                        <div className={styles["toggle-label"]}>
                                            <div className={styles["color-dot"]} style={{ backgroundColor: ruta.ida.color }} />
                                            Ida
                                        </div>
                                        <label className={styles.switch}>
                                            <input 
                                                type="checkbox" 
                                                checked={rutasActivas.includes(`${ruta.id}_ida`)}
                                                onChange={() => toggleRuta(ruta.id, "ida")}
                                            />
                                            <span className={styles.slider}></span>
                                        </label>
                                    </div>
                                )}

                                {ruta.vuelta.coordenadas && (
                                    <div className={styles["toggle-row"]}>
                                        <div className={styles["toggle-label"]}>
                                            <div className={styles["color-dot"]} style={{ backgroundColor: ruta.vuelta.color }} />
                                            Vuelta
                                        </div>
                                        <label className={styles.switch}>
                                            <input 
                                                type="checkbox" 
                                                checked={rutasActivas.includes(`${ruta.id}_vuelta`)}
                                                onChange={() => toggleRuta(ruta.id, "vuelta")}
                                            />
                                            <span className={styles.slider}></span>
                                        </label>
                                    </div>
                                )}
                            </div>
                        ))}

                        {activeTab === "favs" && (
                            paraderosFavoritos.length === 0 ? (
                                <p className={styles["empty-message"]}>Aún no tienes paraderos guardados.</p>
                            ) : (
                                paraderosFavoritos.map((paradero) => (
                                    <div 
                                        key={paradero.id} 
                                        className={clsx(styles["line-control-card"], styles["clickable-card"])} 
                                        onClick={() => irAlParadero(paradero)}
                                    >
                                        <div className={styles["fav-card-header"]}>
                                            <div className={styles["fav-title-box"]}>
                                                <strong className={styles["fav-title"]}>
                                                    <MapPin size={16} /> {paradero.nombre}
                                                </strong>
                                                <span className={styles["fav-address"]}>{paradero.direccion}</span>
                                            </div>
                                            <button 
                                                className={styles["star-button"]}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    toggleFavorito(paradero.id);
                                                }}
                                            >
                                                <Star fill="#f1c40f" color="#f1c40f" size={24} />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )
                        )}
                    </div>
                </VBox>
            </aside>
        </div>
    );
};

export default Sidebar;