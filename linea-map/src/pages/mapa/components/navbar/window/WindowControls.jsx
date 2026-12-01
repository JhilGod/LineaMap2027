import {
    X,
    Maximize2,
    Minimize2,
    Move
} from "lucide-react";

import { useEffect, useState } from "react";
import Button from "../../../../../components/button/Button";

import {
    BUTTON_RADIUS,
    BUTTON_SIZE,
    BUTTON_TYPE,
    BUTTON_ANIMATION
} from "../../../../../components/button/Button.constants";
import styles from "./WindowControls.module.css";
import { Minus } from "lucide-react";

const WindowControls = () => {
    const [maximized, setMaximized] = useState(false);
    const toggleMaximize = async () => {
        const state = await window.api.app.maximize();
        setMaximized(state);
    };

    useEffect(() => {
        window.api.app.isMaximized()
            .then(setMaximized);
        window.api.app.onMaximizeChange(setMaximized);
    }, []);

    return (
        <div className={styles.container}>
            <Button
                svgLucide={Move}
                buttonRadius={BUTTON_RADIUS.ROUND}
                buttonSize={BUTTON_SIZE.AUTO}
                buttonType={BUTTON_TYPE.GHOST}
                buttonAnimation={BUTTON_ANIMATION.SCALE}
                className={styles.move}
                title="Mover"
            />
            <Button
                svgLucide={Minus}
                buttonRadius={BUTTON_RADIUS.ROUND}
                buttonSize={BUTTON_SIZE.AUTO}
                buttonType={BUTTON_TYPE.GHOST}
                buttonAnimation={BUTTON_ANIMATION.SCALE}
                className={styles.minimize}
                onClick={() => window.api.app.minimize()}
                title="Minimizar"
            />
            <Button
                svgLucide={maximized ? Minimize2 : Maximize2}
                buttonRadius={BUTTON_RADIUS.ROUND}
                buttonSize={BUTTON_SIZE.AUTO}
                buttonType={BUTTON_TYPE.GHOST}
                buttonAnimation={BUTTON_ANIMATION.SCALE}
                className={styles.maximize}
                onClick={toggleMaximize}
                title={
                    maximized
                        ? "Restaurar"
                        : "Maximizar"
                }
            />
            <Button
                svgLucide={X}
                buttonRadius={BUTTON_RADIUS.ROUND}
                buttonSize={BUTTON_SIZE.AUTO}
                buttonType={BUTTON_TYPE.GHOST}
                buttonAnimation={BUTTON_ANIMATION.SCALE}
                className={styles.close}
                onClick={() => window.api.app.close()}
                title="Cerrar"
            />
        </div>
    );
};

export default WindowControls;