// src/pages/mapa/components/navbar/Navbar.jsx

import clsx from "clsx";
import styles from "./Navbar.module.css";
import InputSearch from "./inputSearch/InputSearch";
import Logo from "../../../../components/Logo/Logo";
import WindowControls from "./window/WindowControls";
import { getPlatform } from "../../../../utils/device";
import { PLATFORM } from "../../../../config/platform";
import { useMemo, useState, useEffect } from "react";
import { Moon, Sun, Languages } from "lucide-react";
import { useTranslation } from "react-i18next";
import Button from "../../../../components/button/Button";
import { 
    BUTTON_SIZE, 
    BUTTON_TYPE, 
    BUTTON_RADIUS, 
    BUTTON_ANIMATION 
} from "../../../../components/button/Button.constants";

/**
 * @backend-dev Barra de navegación
 * Contiene el logo, buscador, cambio de tema y controles de ventana (Electron).
 */
const Navbar = ({ onClickMenu, setUbicacionBuscada, className }) => {
    const platform = useMemo(() => getPlatform(), []);
    const { t, i18n } = useTranslation();
    const cambiarIdioma = () => i18n.changeLanguage(i18n.language === "es" ? "en" : "es");

    // Lógica del tema oscuro
    const [isDarkMode, setIsDarkMode] = useState(() => {
        const guardado = localStorage.getItem("theme");
        return guardado === "dark";
    });

    useEffect(() => {
        if (isDarkMode) {
            document.body.classList.add("dark-theme");
            localStorage.setItem("theme", "dark");
        } else {
            document.body.classList.remove("dark-theme");
            localStorage.setItem("theme", "light");
        }
    }, [isDarkMode]);

    return (
        <div className={clsx(className, styles.container)}>
            {/*logo*/}
            <div className={styles.expand}>
                <span className={styles.box}>
                    <Logo />
                </span>
                {/*buscador*/}
                <InputSearch 
                    onClickMenu={onClickMenu} 
                    setUbicacionBuscada={setUbicacionBuscada} 
                />
            </div>

            {/* Botón de Tema (Integrado dentro de tu estilo 'box' original) */}
            <span className={styles.box} style={{ padding: "0 10px" }}>
                <Button 
                    onClick={() => setIsDarkMode(!isDarkMode)}
                    svgLucide={isDarkMode ? Sun : Moon}
                    buttonType={BUTTON_TYPE.GHOST}
                    buttonSize={BUTTON_SIZE.AUTO}
                    buttonRadius={BUTTON_RADIUS.ROUND}
                    buttonAnimation={BUTTON_ANIMATION.SCALE}
                    title={t("navbar.cambiarTema")}
                />
                <Button 
                    onClick={cambiarIdioma}
                    svgLucide={Languages}
                    text={i18n.language === "es" ? "EN" : "ES"}
                    buttonType={BUTTON_TYPE.GHOST}
                    buttonSize={BUTTON_SIZE.AUTO}
                    buttonRadius={BUTTON_RADIUS.ROUND}
                    buttonAnimation={BUTTON_ANIMATION.SCALE}
                    title={t("navbar.cambiarIdioma")}
                />
            </span>

            {/* Opciones de control de ventana */}
            {platform === PLATFORM.DESKTOP && (
                <span className={styles.box}>
                    <WindowControls />
                </span>
            )}
        </div>
    );
};

export default Navbar;