// src/pages/admin/paraderos/AdminParaderosForm.jsx

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { doc, getDoc, addDoc, updateDoc, collection, GeoPoint } from "firebase/firestore";
import { parseCoordenadasParadero } from "../../../utils/formatos";
import { subirFotoParadero, borrarFotoParadero } from "../../../services/imagenes";
import FotoParadero from "./FotoParadero";
import { db } from "../../../config/firebase";
import { ArrowLeft, Save, MapPin, Plus, Minus, LocateFixed } from "lucide-react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { renderToString } from "react-dom/server";
import styles from "./AdminParaderosForm.module.css";
import Button from "../../../components/button/Button";
import Input from "../../../components/input/Input";
import { BUTTON_SIZE, BUTTON_TYPE, BUTTON_RADIUS, BUTTON_ANIMATION } from "../../../components/button/Button.constants";
import { useUserContext } from "../../../context/useUserContext";

// 1. Sub-componente: Detecta el clic y guarda la coordenada exacta
const LocationPicker = ({ setPosition }) => {
    useMapEvents({
        click(e) {
            setPosition({ latitude: e.latlng.lat, longitude: e.latlng.lng });
        }
    });
    return null;
};

// 2. Sub-componente: Controles de Acercar/Alejar y GPS
const MapControls = () => {
    const map = useMap();
    const localizar = () => {
        map.locate().on("locationfound", function (e) {
            map.flyTo(e.latlng, map.getZoom(), { animate: true });
        });
    };

    return (
        <div className={styles["map-controls"]}>
            <Button type="button" svgLucide={Plus} onClick={() => map.zoomIn()} buttonType={BUTTON_TYPE.SECONDARY} buttonSize={BUTTON_SIZE.AUTO} buttonRadius={BUTTON_RADIUS.ROUND} buttonAnimation={BUTTON_ANIMATION.SCALE} title="Acercar" />
            <Button type="button" svgLucide={Minus} onClick={() => map.zoomOut()} buttonType={BUTTON_TYPE.SECONDARY} buttonSize={BUTTON_SIZE.AUTO} buttonRadius={BUTTON_RADIUS.ROUND} buttonAnimation={BUTTON_ANIMATION.SCALE} title="Alejar" />
            <Button type="button" svgLucide={LocateFixed} onClick={localizar} buttonType={BUTTON_TYPE.PRIMARY} buttonSize={BUTTON_SIZE.AUTO} buttonRadius={BUTTON_RADIUS.ROUND} buttonAnimation={BUTTON_ANIMATION.SCALE} title="Mi Ubicación" />
        </div>
    );
};

// 3. Formulario Principal
const AdminParaderosForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEdit = Boolean(id);
    const { metadata } = useUserContext();
    const mapa = metadata.getMapa();

    const [formData, setFormData] = useState({
        nombre: "",
        direccion: "",
        imagen: "",
        coordenadas: null
    });
    // Foto guardada en la base de datos al abrir el formulario (para borrarla si se reemplaza)
    const [imagenOriginal, setImagenOriginal] = useState("");
    // Foto elegida y aún no subida: { archivo, url de vista previa }
    const [fotoNueva, setFotoNueva] = useState(null);
    const cambiarFotoNueva = (nueva) => {
        if (fotoNueva) URL.revokeObjectURL(fotoNueva.url);
        setFotoNueva(nueva);
    };
    const [guardando, setGuardando] = useState(false);

    useEffect(() => {
        if (isEdit) {
            const cargarParadero = async () => {
                const docSnap = await getDoc(doc(db, "paraderos", id));
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    setFormData({
                        nombre: data.nombre || "",
                        direccion: data.direccion || "",
                        imagen: data.imagen || "",
                        coordenadas: parseCoordenadasParadero(data.coordenadas)
                    });
                    setImagenOriginal(data.imagen || "");
                }
            };
            cargarParadero();
        }
    }, [id, isEdit]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const guardarParadero = async (e) => {
        e.preventDefault();
        if (!formData.coordenadas) {
            alert("Por favor, haz clic en el mapa para establecer la ubicación del paradero.");
            return;
        }
        setGuardando(true);
        try {
            // 1. Si se eligió una foto nueva, se comprime y se sube a Storage
            const imagen = fotoNueva ? await subirFotoParadero(fotoNueva.archivo) : String(formData.imagen || "").trim();

            // 2. Las coordenadas se guardan siempre como GeoPoint (ver src/utils/formatos.js)
            const payload = {
                nombre: String(formData.nombre).trim(),
                direccion: String(formData.direccion).trim(),
                imagen,
                coordenadas: new GeoPoint(formData.coordenadas.latitude, formData.coordenadas.longitude)
            };

            if (isEdit) {
                await updateDoc(doc(db, "paraderos", id), payload);
            } else {
                await addDoc(collection(db, "paraderos"), payload);
            }

            // 3. Si la foto anterior era nuestra y ya no se usa, se borra de Storage
            if (imagenOriginal && imagenOriginal !== imagen) {
                await borrarFotoParadero(imagenOriginal);
            }
            navigate("/admin/paraderos");
        } catch (error) {
            console.error("Error al guardar:", error);
            const detalle = error.code === "permission-denied" || error.code === "storage/unauthorized"
                ? "No tienes permiso. Verifica que tu usuario esté en la colección \"admins\"."
                : error.message;
            alert(`Hubo un error al guardar los datos.\n${detalle}`);
        } finally {
            setGuardando(false);
        }
    };

    // Diseño arquitectónico del marcador
    const markerIconHtml = renderToString(
        <div style={{ backgroundColor: 'var(--card)', border: '2px solid var(--primary)', borderRadius: '8px', padding: '4px', display: 'flex', color: 'var(--primary)', boxShadow: '0 4px 8px rgba(0,0,0,0.3)' }}>
            <MapPin size={20} strokeWidth={2.5} />
        </div>
    );
    const markerIcon = L.divIcon({ html: markerIconHtml, className: '', iconSize: [36, 36], iconAnchor: [18, 18] });

    return (
        <div style={{ paddingBottom: "50px" }}>
            <div className={styles.header}>
                <h1 className={styles.title}>{isEdit ? `Editando: ${formData.nombre}` : "Registrar Nuevo Paradero"}</h1>
                <Button 
                    type="button" text="Volver" svgLucide={ArrowLeft} buttonType={BUTTON_TYPE.GHOST} 
                    buttonSize={BUTTON_SIZE.MEDIUM} buttonRadius={BUTTON_RADIUS.MEDIUM} 
                    onClick={() => navigate("/admin/paraderos")} 
                />
            </div>

            <form className={styles["form-card"]} onSubmit={guardarParadero}>
                <div style={{ display: "flex", gap: "20px" }}>
                    <div className={styles["form-group"]} style={{ flex: 1 }}>
                        <label>Nombre del paradero</label>
                        <Input name="nombre" value={formData.nombre} onChange={handleChange} className={styles["full-input"]} placeholder="Ej: Terminal Asoagro" required />
                    </div>
                    <div className={styles["form-group"]} style={{ flex: 1 }}>
                        <label>Dirección aproximada</label>
                        <Input name="direccion" value={formData.direccion} onChange={handleChange} className={styles["full-input"]} placeholder="Ej: Manuel Castillo Ibaceta" required />
                    </div>
                </div>

                <div className={styles["form-group"]}>
                    <label>Foto del paradero (Opcional)</label>
                    <FotoParadero
                        urlActual={formData.imagen}
                        fotoNueva={fotoNueva}
                        onElegir={cambiarFotoNueva}
                        onQuitar={() => { cambiarFotoNueva(null); setFormData(prev => ({ ...prev, imagen: "" })); }}
                    />
                </div>

                <div className={styles["form-group"]}>
                    <label>Ubicación en el Mapa <span style={{ color: "var(--danger)", fontWeight: "normal" }}>* (Haz clic para colocar la chincheta)</span></label>
                    <div className={styles["map-wrapper"]}>
                        <MapContainer center={mapa.getCenter()} zoom={15} style={{ height: "100%", width: "100%", zIndex: 1, cursor: "crosshair" }} zoomControl={false}>
                            <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
                            <LocationPicker setPosition={(coords) => setFormData(prev => ({ ...prev, coordenadas: coords }))} />
                            <MapControls />
                            
                            {/* Dibuja el marcador si ya se hizo clic */}
                            {formData.coordenadas && (
                                <Marker position={[formData.coordenadas.latitude, formData.coordenadas.longitude]} icon={markerIcon} />
                            )}
                        </MapContainer>
                    </div>
                </div>

                <div style={{ marginTop: "20px", borderTop: "1px solid var(--muted)", paddingTop: "20px" }}>
                    <Button 
                        type="submit" text={guardando ? "Guardando..." : (isEdit ? "Actualizar Paradero" : "Guardar Paradero")} svgLucide={Save} disabled={guardando} 
                        buttonType={BUTTON_TYPE.PRIMARY} buttonSize={BUTTON_SIZE.LARGE} buttonRadius={BUTTON_RADIUS.MEDIUM} 
                        buttonAnimation={BUTTON_ANIMATION.ELEVATE} style={{ width: "100%" }} 
                    />
                </div>
            </form>
        </div>
    );
};

export default AdminParaderosForm;