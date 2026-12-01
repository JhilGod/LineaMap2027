// src/pages/admin/lineas/components/AdminRouteDrawer.jsx

import { MapContainer, TileLayer, Polyline, useMapEvents, Marker, useMap } from "react-leaflet";
import L from "leaflet";
import { Undo, Trash2, CircleDot, Plus, Minus, LocateFixed } from "lucide-react";
import { renderToString } from "react-dom/server";
import styles from "./AdminRouteDrawer.module.css";
import Button from "../../../../components/button/Button";
import { BUTTON_SIZE, BUTTON_TYPE, BUTTON_RADIUS, BUTTON_ANIMATION } from "../../../../components/button/Button.constants";
import { useUserContext } from "../../../../context/useUserContext";

const ClickHandler = ({ onAddPoint }) => {
    useMapEvents({
        click(e) {
            onAddPoint([e.latlng.lat, e.latlng.lng]);
        }
    });
    return null;
};

const DrawerControls = () => {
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

const AdminRouteDrawer = ({ label, color, coordinates, onChange }) => {
    const { metadata } = useUserContext();
    const mapa = metadata.getMapa();

    const handleAddPoint = (punto) => {
        onChange([...coordinates, punto]);
    };

    // NUEVA FUNCIÓN: Actualiza un punto específico cuando lo arrastras
    const handleDragPoint = (index, lat, lng) => {
        const nuevasCoordenadas = [...coordinates];
        nuevasCoordenadas[index] = [lat, lng];
        onChange(nuevasCoordenadas);
    };

    const handleUndo = () => {
        onChange(coordinates.slice(0, -1)); 
    };

    const handleClear = () => {
        if (window.confirm("¿Seguro que quieres borrar todo el trazo?")) {
            onChange([]);
        }
    };

    // Le agregamos cursor de "mover" para que el usuario sepa que es arrastrable
    const nodeIconHtml = renderToString(
        <div style={{ color: color, backgroundColor: 'white', borderRadius: '50%', border: `2px solid ${color}`, display: 'flex', cursor: 'grab' }}>
            <CircleDot size={12} strokeWidth={3} />
        </div>
    );
    const nodeIcon = L.divIcon({ html: nodeIconHtml, className: '', iconSize: [16, 16], iconAnchor: [8, 8] });

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <span>Dibujar trazado de {label}</span>
                <div className={styles.actions}>
                    <Button type="button" svgLucide={Undo} buttonType={BUTTON_TYPE.SECONDARY} buttonSize={BUTTON_SIZE.SMALL} buttonRadius={BUTTON_RADIUS.SMALL} onClick={handleUndo} disabled={coordinates.length === 0} title="Deshacer último clic" />
                    <Button type="button" svgLucide={Trash2} buttonType={BUTTON_TYPE.DANGER} buttonSize={BUTTON_SIZE.SMALL} buttonRadius={BUTTON_RADIUS.SMALL} onClick={handleClear} disabled={coordinates.length === 0} title="Borrar todo" />
                </div>
            </div>
            
            <MapContainer center={mapa.getCenter()} zoom={15} className={styles["map-container"]} zoomControl={false}>
                <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
                <ClickHandler onAddPoint={handleAddPoint} />
                <DrawerControls />
                
                {coordinates.length > 0 && (
                    <Polyline positions={coordinates} color={color} weight={5} />
                )}
                
                {/* AHORA LOS PUNTOS SON ARRASTRABLES (draggable={true}) */}
                {coordinates.map((pt, i) => (
                    <Marker 
                        key={i} 
                        position={pt} 
                        icon={nodeIcon} 
                        draggable={true} 
                        eventHandlers={{
                            dragend: (e) => {
                                const marker = e.target;
                                const position = marker.getLatLng();
                                handleDragPoint(i, position.lat, position.lng);
                            }
                        }} 
                    />
                ))}
            </MapContainer>
        </div>
    );
};

export default AdminRouteDrawer;