// src/pages/admin/lineas/AdminLineasForm.jsx

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { doc, getDoc, addDoc, updateDoc, collection } from "firebase/firestore";
import { db } from "../../../config/firestore";
import { ArrowLeft, Save, FileText, MapPin } from "lucide-react"; // ÍCONOS EN LUGAR DE EMOJIS
import clsx from "clsx";
import styles from "./AdminLineasForm.module.css";
import Button from "../../../components/button/Button";
import Input from "../../../components/input/Input";
import { BUTTON_SIZE, BUTTON_TYPE, BUTTON_RADIUS, BUTTON_ANIMATION } from "../../../components/button/Button.constants";
import AdminRouteDrawer from "./components/AdminRouteDrawer"; 
import { parseRuta, rutaParaGuardar } from "../../../utils/formatos";

const AdminLineasForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEdit = Boolean(id);

    const [activeTab, setActiveTab] = useState("datos");

    const [formData, setFormData] = useState({
        nombre: "",
        tarifaDia: 1000,
        tarifaNoche: 1300,
        color_ida: "#1e90ff",
        color_vuelta: "#ba1a3a",
        ruta_ida: [],
        ruta_vuelta: []
    });

    useEffect(() => {
        if (isEdit) {
            const cargarLinea = async () => {
                const docRef = doc(db, "lineas", id);
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    
                    // parseRuta acepta todos los formatos antiguos (texto, [lng, lat, 0], {lat, lng})
                    // y devuelve [[lat, lng], ...], que es lo que usa el editor de rutas.
                    setFormData({
                        ...data,
                        ruta_ida: parseRuta(data.ruta_ida),
                        ruta_vuelta: parseRuta(data.ruta_vuelta)
                    });
                }
            };
            cargarLinea();
        }
    }, [id, isEdit]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleCoordenadasChange = (direccion, nuevasCoordenadas) => {
        setFormData(prev => ({ ...prev, [direccion]: nuevasCoordenadas }));
    };

    const guardarLinea = async (e) => {
        e.preventDefault();
        try {
            // Firestore no acepta arreglos dentro de arreglos, por eso cada punto
            // se guarda como { lat, lng } (ver src/utils/formatos.js).
            const payload = {
                nombre: String(formData.nombre).trim(),
                tarifaDia: Number(formData.tarifaDia),
                tarifaNoche: Number(formData.tarifaNoche),
                color_ida: formData.color_ida,
                color_vuelta: formData.color_vuelta,
                ruta_ida: rutaParaGuardar(formData.ruta_ida),
                ruta_vuelta: rutaParaGuardar(formData.ruta_vuelta)
            };

            if (isEdit) {
                await updateDoc(doc(db, "lineas", id), payload);
            } else {
                await addDoc(collection(db, "lineas"), payload);
            }
            navigate("/admin/lineas");
        } catch (error) {
            console.error("Error al guardar:", error);
            alert("Hubo un error al guardar los datos. Revisa la consola para más detalles.");
        }
    };

    return (
        <div style={{ paddingBottom: "50px" }}>
            <div className={styles.header}>
                <h1 className={styles.title}>{isEdit ? `Editando: ${formData.nombre}` : "Registrar Nuevo Colectivo"}</h1>
                <Button 
                    type="button" text="Volver" svgLucide={ArrowLeft} buttonType={BUTTON_TYPE.GHOST}
                    buttonSize={BUTTON_SIZE.MEDIUM} buttonRadius={BUTTON_RADIUS.MEDIUM}
                    onClick={() => navigate("/admin/lineas")}
                />
            </div>

            <div className={styles["form-card"]} style={{ maxWidth: "800px", margin: "0 auto" }}>
                
                {/* NAVEGACIÓN POR PESTAÑAS (Sin Emojis y con diseño alineado) */}
                <div className={styles.tabs}>
                    <button type="button" onClick={() => setActiveTab("datos")} className={clsx(styles["tab-button"], activeTab === "datos" && styles["tab-active"])} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <FileText size={18} /> Datos Básicos
                    </button>
                    <button type="button" onClick={() => setActiveTab("ida")} className={clsx(styles["tab-button"], activeTab === "ida" && styles["tab-active"])} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <MapPin size={18} /> Dibujar Ida ({formData.ruta_ida.length} pts)
                    </button>
                    <button type="button" onClick={() => setActiveTab("vuelta")} className={clsx(styles["tab-button"], activeTab === "vuelta" && styles["tab-active"])} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                        <MapPin size={18} /> Dibujar Vuelta ({formData.ruta_vuelta.length} pts)
                    </button>
                </div>

                <form onSubmit={guardarLinea}>
                    {/* RENDERIZADO CONDICIONAL (Evita el bug del mapa gris) */}
                    
                    {activeTab === "datos" && (
                        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                            <div className={styles["form-group"]}>
                                <label>Nombre del recorrido</label>
                                <Input name="nombre" value={formData.nombre} onChange={handleChange} className={styles["full-input"]} placeholder="Ej: Línea 12" required />
                            </div>

                            <div style={{ display: "flex", gap: "20px" }}>
                                <div className={styles["form-group"]} style={{ flex: 1 }}>
                                    <label>Tarifa Diurna ($)</label>
                                    <Input name="tarifaDia" type="number" value={formData.tarifaDia} onChange={handleChange} className={styles["full-input"]} required />
                                </div>
                                <div className={styles["form-group"]} style={{ flex: 1 }}>
                                    <label>Tarifa Nocturna ($)</label>
                                    <Input name="tarifaNoche" type="number" value={formData.tarifaNoche} onChange={handleChange} className={styles["full-input"]} required />
                                </div>
                            </div>

                            <div style={{ display: "flex", gap: "20px" }}>
                                <div className={styles["form-group"]} style={{ flex: 1 }}>
                                    <label>Color de Ida</label>
                                    <Input name="color_ida" type="color" value={formData.color_ida} onChange={handleChange} style={{ height: "40px", cursor: "pointer", width: "100%", padding: "0" }} />
                                </div>
                                <div className={styles["form-group"]} style={{ flex: 1 }}>
                                    <label>Color de Vuelta</label>
                                    <Input name="color_vuelta" type="color" value={formData.color_vuelta} onChange={handleChange} style={{ height: "40px", cursor: "pointer", width: "100%", padding: "0" }} />
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === "ida" && (
                        <div>
                            <AdminRouteDrawer 
                                label="Ida" color={formData.color_ida} 
                                coordinates={formData.ruta_ida} 
                                onChange={(coords) => handleCoordenadasChange("ruta_ida", coords)} 
                            />
                            <p style={{ fontSize: "13px", color: "var(--muted)", marginTop: "10px" }}>* Haz clic en el mapa para ir uniendo las calles. Usa el botón "Deshacer" si te equivocas de calle.</p>
                        </div>
                    )}

                    {activeTab === "vuelta" && (
                        <div>
                            <AdminRouteDrawer 
                                label="Vuelta" color={formData.color_vuelta} 
                                coordinates={formData.ruta_vuelta} 
                                onChange={(coords) => handleCoordenadasChange("ruta_vuelta", coords)} 
                            />
                            <p style={{ fontSize: "13px", color: "var(--muted)", marginTop: "10px" }}>* Haz clic en el mapa para ir uniendo las calles. Usa el botón "Deshacer" si te equivocas de calle.</p>
                        </div>
                    )}

                    <div style={{ marginTop: "30px", borderTop: "1px solid var(--muted)", paddingTop: "20px" }}>
                        <Button 
                            type="submit"
                            text={isEdit ? "Actualizar Colectivo" : "Guardar Colectivo en Firebase"}
                            svgLucide={Save} buttonType={BUTTON_TYPE.PRIMARY}
                            buttonSize={BUTTON_SIZE.LARGE} buttonRadius={BUTTON_RADIUS.MEDIUM}
                            buttonAnimation={BUTTON_ANIMATION.ELEVATE} style={{ width: "100%" }}
                        />
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdminLineasForm;