// src/pages/admin/lineas/AdminLineas.jsx

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, onSnapshot, deleteDoc, doc } from "firebase/firestore";
import { db } from "../../../config/firestore";
import { Plus, Edit, Trash2 } from "lucide-react";
import styles from "./AdminLineas.module.css";
import Button from "../../../components/button/Button";
import { BUTTON_SIZE, BUTTON_TYPE, BUTTON_RADIUS, BUTTON_ANIMATION } from "../../../components/button/Button.constants";

const AdminLineas = () => {
    const navigate = useNavigate();
    const [lineas, setLineas] = useState([]);

    useEffect(() => {
        // onSnapshot escucha cambios en tiempo real
        const unsubscribe = onSnapshot(collection(db, "lineas"), (snapshot) => {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setLineas(data);
        });
        return () => unsubscribe();
    }, []);

    const eliminarLinea = async (id) => {
        if (window.confirm("¿Estás seguro de eliminar este colectivo de forma permanente?")) {
            try {
                await deleteDoc(doc(db, "lineas", id));
            } catch (error) {
                console.error("Error eliminando línea:", error);
            }
        }
    };

    return (
        <div>
            <div className={styles.header}>
                <h1 className={styles.title}>Líneas Registradas</h1>
                <Button 
                    text="Nueva Línea"
                    svgLucide={Plus}
                    buttonType={BUTTON_TYPE.PRIMARY}
                    buttonSize={BUTTON_SIZE.MEDIUM}
                    buttonRadius={BUTTON_RADIUS.MEDIUM}
                    buttonAnimation={BUTTON_ANIMATION.ELEVATE}
                    onClick={() => navigate("/admin/lineas/nueva")}
                />
            </div>

            <div className={styles.grid}>
                {lineas.map(linea => (
                    <div key={linea.id} className={styles.card}>
                        <div className={styles["card-header"]}>
                            {linea.nombre || "Sin Nombre"}
                        </div>
                        <div className={styles["card-body"]}>
                            <p><strong>Tarifa Diurna:</strong> ${linea.tarifaDia || 0}</p>
                            <p><strong>Tarifa Nocturna:</strong> ${linea.tarifaNoche || 0}</p>
                        </div>
                        <div className={styles["card-actions"]}>
                            <Button 
                                text="Editar"
                                svgLucide={Edit}
                                buttonType={BUTTON_TYPE.SECONDARY}
                                buttonSize={BUTTON_SIZE.SMALL}
                                buttonRadius={BUTTON_RADIUS.SMALL}
                                style={{ flex: 1 }}
                                onClick={() => navigate(`/admin/lineas/editar/${linea.id}`)}
                            />
                            <Button 
                                svgLucide={Trash2}
                                buttonType={BUTTON_TYPE.DANGER}
                                buttonSize={BUTTON_SIZE.SMALL}
                                buttonRadius={BUTTON_RADIUS.SMALL}
                                onClick={() => eliminarLinea(linea.id)}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AdminLineas;