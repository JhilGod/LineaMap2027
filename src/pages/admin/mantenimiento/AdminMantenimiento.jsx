// src/pages/admin/mantenimiento/AdminMantenimiento.jsx
//
// Revisa los datos de Firestore y permite convertirlos al formato oficial
// con un clic, usando la sesión del administrador (sin escribir contraseñas
// en la terminal). La lógica está en utils/normalizacion.js.

import { useState } from "react";
import { collection, getDocs, doc, writeBatch, GeoPoint } from "firebase/firestore";
import { db } from "../../../config/firestore";
import { SearchCheck, Wrench, AlertTriangle, CheckCircle2, ArrowRight, Trash2 } from "lucide-react";
import listaStyles from "../lineas/AdminLineas.module.css";
import styles from "./AdminMantenimiento.module.css";
import Button from "../../../components/button/Button";
import { BUTTON_SIZE, BUTTON_TYPE, BUTTON_RADIUS, BUTTON_ANIMATION } from "../../../components/button/Button.constants";
import { planificarNormalizacion } from "../../../utils/normalizacion";

const leer = async (nombre) =>
    (await getDocs(collection(db, nombre))).docs.map((d) => ({ id: d.id, datos: d.data() }));

const AdminMantenimiento = () => {
    const [estado, setEstado] = useState("inicial"); // inicial | revisando | listo | aplicando | aplicado | error
    const [resultado, setResultado] = useState(null);
    const [mensaje, setMensaje] = useState("");

    const revisar = async () => {
        setEstado("revisando");
        setMensaje("");
        try {
            const [lineas, paraderos] = await Promise.all([leer("lineas"), leer("paraderos")]);
            setResultado(
                planificarNormalizacion(lineas, paraderos, {
                    esGeoPoint: (v) => v instanceof GeoPoint,
                    crearGeoPoint: (lat, lng) => new GeoPoint(lat, lng),
                })
            );
            setEstado("listo");
        } catch (error) {
            console.error(error);
            setMensaje("No se pudieron leer los datos. Revisa tu conexión.");
            setEstado("error");
        }
    };

    const aplicar = async () => {
        const total = resultado.cambios.length;
        if (!window.confirm(`Se aplicarán ${total} cambios en la base de datos. ¿Continuar?`)) return;

        setEstado("aplicando");
        try {
            // Un lote es atómico: o se aplican todos los cambios o ninguno.
            const lote = writeBatch(db);
            for (const c of resultado.cambios) {
                const ref = doc(db, c.coleccion, c.id);
                if (c.tipo === "borrar") lote.delete(ref);
                else lote.update(ref, c.datos);
            }
            await lote.commit();
            setMensaje(`Listo: se aplicaron ${total} cambios.`);
            setEstado("aplicado");
            setResultado(null);
        } catch (error) {
            console.error(error);
            setMensaje(
                error.code === "permission-denied"
                    ? "Permiso denegado: tu usuario no está en la colección \"admins\" de Firestore."
                    : "No se pudieron aplicar los cambios. No se modificó nada."
            );
            setEstado("error");
        }
    };

    const ocupado = estado === "revisando" || estado === "aplicando";

    return (
        <div>
            <div className={listaStyles.header}>
                <h1 className={listaStyles.title}>Mantenimiento de datos</h1>
            </div>

            <div className={styles.panel}>
                <p className={styles.texto}>
                    Revisa que las líneas y los paraderos estén guardados en el formato que usa la app,
                    detecta paraderos duplicados y avisa de líneas sin recorrido. Primero se muestra
                    la lista de cambios; nada se modifica hasta que presiones <strong>Aplicar cambios</strong>.
                </p>

                <Button
                    text={estado === "revisando" ? "Revisando..." : "Revisar datos"}
                    svgLucide={SearchCheck}
                    buttonType={BUTTON_TYPE.SECONDARY}
                    buttonSize={BUTTON_SIZE.MEDIUM}
                    buttonRadius={BUTTON_RADIUS.MEDIUM}
                    buttonAnimation={BUTTON_ANIMATION.SCALE}
                    onClick={revisar}
                    disabled={ocupado}
                />

                {mensaje && (
                    <p className={estado === "error" ? styles.error : styles.exito}>
                        {estado === "error" ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />} {mensaje}
                    </p>
                )}

                {resultado && (
                    <>
                        {resultado.avisos.length > 0 && (
                            <section className={styles.seccion}>
                                <h2 className={styles.subtitulo}>Para revisar a mano ({resultado.avisos.length})</h2>
                                <ul className={styles.lista}>
                                    {resultado.avisos.map((a) => (
                                        <li key={a} className={styles.aviso}><AlertTriangle size={14} /> {a}</li>
                                    ))}
                                </ul>
                            </section>
                        )}

                        <section className={styles.seccion}>
                            <h2 className={styles.subtitulo}>Cambios automáticos ({resultado.cambios.length})</h2>
                            {resultado.cambios.length === 0 ? (
                                <p className={styles.exito}><CheckCircle2 size={16} /> Los datos ya están en el formato correcto.</p>
                            ) : (
                                <>
                                    <ul className={styles.lista}>
                                        {resultado.cambios.map((c) => (
                                            <li key={`${c.coleccion}/${c.id}`} className={c.tipo === "borrar" ? styles.borrar : undefined}>
                                                {c.tipo === "borrar" ? <Trash2 size={14} /> : <ArrowRight size={14} />} {c.descripcion}
                                            </li>
                                        ))}
                                    </ul>
                                    <Button
                                        text={estado === "aplicando" ? "Aplicando..." : "Aplicar cambios"}
                                        svgLucide={Wrench}
                                        buttonType={BUTTON_TYPE.PRIMARY}
                                        buttonSize={BUTTON_SIZE.MEDIUM}
                                        buttonRadius={BUTTON_RADIUS.MEDIUM}
                                        buttonAnimation={BUTTON_ANIMATION.ELEVATE}
                                        onClick={aplicar}
                                        disabled={ocupado}
                                    />
                                </>
                            )}
                        </section>
                    </>
                )}
            </div>
        </div>
    );
};

export default AdminMantenimiento;
