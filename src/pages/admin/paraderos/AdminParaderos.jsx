// src/pages/admin/paraderos/AdminParaderos.jsx

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, onSnapshot, deleteDoc, doc } from "firebase/firestore";
import { db } from "../../../config/firestore";
import { borrarFotoParadero } from "../../../services/imagenes";
import { Plus, Edit, Trash2, MapPin } from "lucide-react";
// Reutilizamos el CSS que ya creaste para las líneas para no duplicar código
import styles from "../lineas/AdminLineas.module.css"; 
import Button from "../../../components/button/Button";
import { BUTTON_SIZE, BUTTON_TYPE, BUTTON_RADIUS, BUTTON_ANIMATION } from "../../../components/button/Button.constants";

const AdminParaderos = () => {
    const navigate = useNavigate();
    const [paraderos, setParaderos] = useState([]);

    useEffect(() => {
        const unsubscribe = onSnapshot(collection(db, "paraderos"), (snapshot) => {
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setParaderos(data);
        });
        return () => unsubscribe();
    }, []);

    const eliminarParadero = async (id) => {
        if (window.confirm("¿Estás seguro de eliminar este paradero de forma permanente?")) {
            try {
                const paradero = paraderos.find(p => p.id === id);
                await deleteDoc(doc(db, "paraderos", id));
                // Si tenía una foto subida por la app, también se borra de Storage
                await borrarFotoParadero(paradero?.imagen);
            } catch (error) {
                console.error("Error eliminando paradero:", error);
            }
        }
    };

    return (
        <div>
            <div className={styles.header}>
                <h1 className={styles.title}>Paraderos Registrados</h1>
                <Button 
                    text="Nuevo Paradero"
                    svgLucide={Plus}
                    buttonType={BUTTON_TYPE.PRIMARY}
                    buttonSize={BUTTON_SIZE.MEDIUM}
                    buttonRadius={BUTTON_RADIUS.MEDIUM}
                    buttonAnimation={BUTTON_ANIMATION.ELEVATE}
                    onClick={() => navigate("/admin/paraderos/nuevo")}
                />
            </div>

            <div className={styles.grid}>
                {paraderos.map(paradero => (
                    <div key={paradero.id} className={styles.card}>
                        <div className={styles["card-header"]}>
                            <MapPin size={18} color="var(--primary)" /> 
                            <span style={{flex: 1, marginLeft: "8px"}}>{paradero.nombre || "Sin Nombre"}</span>
                        </div>
                        <div className={styles["card-body"]}>
                            <p><strong>Dirección:</strong> {paradero.direccion || "N/A"}</p>
                            <p style={{ fontSize: "12px", color: "var(--muted)" }}>
                                {paradero.coordenadas 
                                    ? `📍 Lat: ${paradero.coordenadas.latitude.toFixed(4)}, Lng: ${paradero.coordenadas.longitude.toFixed(4)}` 
                                    : "Sin ubicación en el mapa"}
                            </p>
                        </div>
                        <div className={styles["card-actions"]}>
                            <Button 
                                text="Editar"
                                svgLucide={Edit}
                                buttonType={BUTTON_TYPE.SECONDARY}
                                buttonSize={BUTTON_SIZE.SMALL}
                                buttonRadius={BUTTON_RADIUS.SMALL}
                                style={{ flex: 1 }}
                                onClick={() => navigate(`/admin/paraderos/editar/${paradero.id}`)}
                            />
                            <Button 
                                svgLucide={Trash2}
                                buttonType={BUTTON_TYPE.DANGER}
                                buttonSize={BUTTON_SIZE.SMALL}
                                buttonRadius={BUTTON_RADIUS.SMALL}
                                onClick={() => eliminarParadero(paradero.id)}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AdminParaderos;