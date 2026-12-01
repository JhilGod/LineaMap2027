// src/pages/admin/paraderos/FotoParadero.jsx
//
// Selector de foto para el formulario de paraderos: muestra la foto actual o
// la nueva elegida, y permite cambiarla o quitarla. La subida a Storage la
// hace el formulario al guardar (así no quedan fotos huérfanas si se cancela).

import { useRef } from "react";
import { ImagePlus, Trash2, RefreshCw, AlertTriangle } from "lucide-react";
import styles from "./AdminParaderosForm.module.css";
import Button from "../../../components/button/Button";
import { BUTTON_SIZE, BUTTON_TYPE, BUTTON_RADIUS } from "../../../components/button/Button.constants";
import { esFotoPropia, TAMANO_MAXIMO_MB } from "../../../services/imagenes";

/**
 * @param {string} urlActual  Foto guardada actualmente (URL)
 * @param {{archivo: File, url: string} | null} fotoNueva  Foto elegida y aún no subida
 * @param {(foto: {archivo: File, url: string}) => void} onElegir
 * @param {() => void} onQuitar
 */
const FotoParadero = ({ urlActual, fotoNueva, onElegir, onQuitar }) => {
    const inputRef = useRef(null);

    const vistaPrevia = fotoNueva?.url || urlActual;
    const esExterna = !fotoNueva && urlActual && !esFotoPropia(urlActual);

    const manejarArchivo = (e) => {
        const archivo = e.target.files?.[0];
        e.target.value = ""; // permite volver a elegir el mismo archivo
        if (!archivo) return;
        if (!archivo.type.startsWith("image/")) {
            alert("El archivo elegido no es una imagen.");
            return;
        }
        if (archivo.size > TAMANO_MAXIMO_MB * 1024 * 1024) {
            alert(`La imagen pesa más de ${TAMANO_MAXIMO_MB} MB.`);
            return;
        }
        // URL temporal para previsualizar la foto antes de subirla
        onElegir({ archivo, url: URL.createObjectURL(archivo) });
    };

    return (
        <div className={styles["foto-box"]}>
            <input ref={inputRef} type="file" accept="image/*" hidden onChange={manejarArchivo} />

            {vistaPrevia ? (
                <img src={vistaPrevia} alt="Foto del paradero" className={styles["foto-preview"]} />
            ) : (
                <button type="button" className={styles["foto-vacia"]} onClick={() => inputRef.current?.click()}>
                    <ImagePlus size={28} />
                    <span>Elegir foto (se comprime automáticamente)</span>
                </button>
            )}

            {esExterna && (
                <p className={styles["foto-aviso"]}>
                    <AlertTriangle size={14} /> Esta foto está enlazada desde otro sitio y puede dejar de verse. Sube una foto propia.
                </p>
            )}

            {vistaPrevia && (
                <div className={styles["foto-acciones"]}>
                    <Button type="button" text="Cambiar foto" svgLucide={RefreshCw} buttonType={BUTTON_TYPE.SECONDARY}
                        buttonSize={BUTTON_SIZE.SMALL} buttonRadius={BUTTON_RADIUS.SMALL} onClick={() => inputRef.current?.click()} />
                    <Button type="button" text="Quitar foto" svgLucide={Trash2} buttonType={BUTTON_TYPE.DANGER}
                        buttonSize={BUTTON_SIZE.SMALL} buttonRadius={BUTTON_RADIUS.SMALL} onClick={onQuitar} />
                </div>
            )}
        </div>
    );
};

export default FotoParadero;
