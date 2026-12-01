// src/pages/mapa/components/map/MapControls.jsx

import { useMap } from "react-leaflet";
import { Plus, Minus, LocateFixed } from "lucide-react";
import Button from "../../../../components/button/Button";
import { BUTTON_SIZE, BUTTON_TYPE, BUTTON_RADIUS, BUTTON_ANIMATION } from "../../../../components/button/Button.constants";
import styles from "./MapControls.module.css";

const MapControls = ({ setUbicacionActual }) => {
    const map = useMap();

    const localizarUsuario = () => {
        map.off("locationfound"); 
        map.locate().on("locationfound", function (e) {
            setUbicacionActual({
                nombre: null, // el popup muestra "Tu ubicación" en el idioma elegido
                coordenadas: [e.latlng.lat, e.latlng.lng]
            });
            // Hacemos que la cámara vuele hacia el usuario fluidamente
            map.flyTo(e.latlng, map.getZoom(), { animate: true });
        });
    };

    return (
        <div className={styles["controls-container"]}>
            <Button 
                svgLucide={Plus} onClick={() => map.zoomIn()} 
                buttonType={BUTTON_TYPE.SECONDARY} buttonSize={BUTTON_SIZE.AUTO} 
                buttonRadius={BUTTON_RADIUS.ROUND} buttonAnimation={BUTTON_ANIMATION.SCALE}
            />
            <Button 
                svgLucide={Minus} onClick={() => map.zoomOut()} 
                buttonType={BUTTON_TYPE.SECONDARY} buttonSize={BUTTON_SIZE.AUTO} 
                buttonRadius={BUTTON_RADIUS.ROUND} buttonAnimation={BUTTON_ANIMATION.SCALE}
            />
            <Button 
                svgLucide={LocateFixed} onClick={localizarUsuario} 
                buttonType={BUTTON_TYPE.PRIMARY} buttonSize={BUTTON_SIZE.AUTO} 
                buttonRadius={BUTTON_RADIUS.ROUND} buttonAnimation={BUTTON_ANIMATION.SCALE}
            />
        </div>
    );
};

export default MapControls;