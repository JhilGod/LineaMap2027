// src/components/pantalla-carga/PantallaCarga.jsx

import Logo from "../Logo/Logo";
import styles from "./PantallaCarga.module.css";

/** Pantalla completa con el logo y un indicador de carga. */
const PantallaCarga = () => (
    <div className={styles.contenedor} role="status" aria-live="polite">
        <Logo />
        <span className={styles.spinner} aria-hidden="true" />
    </div>
);

export default PantallaCarga;
