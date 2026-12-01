// src/pages/mapa/components/map/MapControls.jsx

import { useMap } from "react-leaflet";
import { useTranslation } from "react-i18next";
import { Plus, Minus, LocateFixed } from "lucide-react";
import Button from "../../../../components/button/Button";
import { BUTTON_SIZE, BUTTON_TYPE, BUTTON_RADIUS, BUTTON_ANIMATION } from "../../../../components/button/Button.constants";
import styles from "./MapControls.module.css";

/** Botones de zoom y "mi ubicación". En celular se oculta el zoom (se usa el gesto de pellizcar). */
const MapControls = ({ onUbicar }) => {
    const map = useMap();
    const { t } = useTranslation();

    return (
        <div className={styles["controls-container"]}>
            <div className={styles.zoom}>
                <Button
                    svgLucide={Plus} onClick={() => map.zoomIn()}
                    buttonType={BUTTON_TYPE.SECONDARY} buttonSize={BUTTON_SIZE.AUTO}
                    buttonRadius={BUTTON_RADIUS.ROUND} buttonAnimation={BUTTON_ANIMATION.SCALE}
                    title={t("controles.acercar")} aria-label={t("controles.acercar")}
                />
                <Button
                    svgLucide={Minus} onClick={() => map.zoomOut()}
                    buttonType={BUTTON_TYPE.SECONDARY} buttonSize={BUTTON_SIZE.AUTO}
                    buttonRadius={BUTTON_RADIUS.ROUND} buttonAnimation={BUTTON_ANIMATION.SCALE}
                    title={t("controles.alejar")} aria-label={t("controles.alejar")}
                />
            </div>
            <Button
                svgLucide={LocateFixed} onClick={onUbicar}
                buttonType={BUTTON_TYPE.PRIMARY} buttonSize={BUTTON_SIZE.AUTO}
                buttonRadius={BUTTON_RADIUS.ROUND} buttonAnimation={BUTTON_ANIMATION.SCALE}
                title={t("controles.miUbicacion")} aria-label={t("controles.miUbicacion")}
            />
        </div>
    );
};

export default MapControls;
