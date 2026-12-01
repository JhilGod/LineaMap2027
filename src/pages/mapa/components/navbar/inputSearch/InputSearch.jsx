import { useState, useEffect, useRef } from "react";
import clsx from "clsx";
import styles from "./InputSearch.module.css";
import { useTranslation } from "react-i18next";
import { Menu, Search, MapPin } from "lucide-react";
import Button from "../../../../../components/button/Button";
import { BUTTON_SIZE, BUTTON_TYPE } from "../../../../../components/button/Button.constants";

/**
 * Componente InputSearch
 * Gestiona la barra de búsqueda superior, integrando peticiones a la API de Nominatim (OpenStreetMap)
 * para sugerir ubicaciones en tiempo real utilizando un sistema anti-rebote (debounce).
 * 
 * @author ian-crystal
 * 
 * @param {Object} props - Propiedades del componente.
 * @param {Function} props.onClickMenu - Función a ejecutar al presionar el botón de menú lateral.
 * @param {Function} props.setUbicacionBuscada - Función que actualiza el estado global de la cámara y el pin del mapa.
 * @param {string} props.className - Clases CSS adicionales para el contenedor.
 * @param {string} props.type - Tipo de input (por defecto "text").
 */
const InputSearch = ({ onClickMenu, setUbicacionBuscada, textoInicial = "", className, type, ...props }) => {
    const { t } = useTranslation();
    const [query, setQuery] = useState(textoInicial);
    const [sugerencias, setSugerencias] = useState([]);
    const [mostrarSugerencias, setMostrarSugerencias] = useState(false);
    
    // Referencia mutable para almacenar el temporizador del debounce sin causar re-renderizados
    const timeoutRef = useRef(null);

    /**
     * Efecto secundario que maneja el sistema Anti-rebote (Debounce).
     * Evita saturar la API pública realizando la petición solo cuando 
     * el usuario ha dejado de escribir por 500 milisegundos.
     */
    useEffect(() => {
        // Evitar búsquedas de menos de 3 caracteres (la lista se oculta al renderizar)
        if (query.length < 3) return;

        // Limpiar el temporizador anterior si el usuario sigue escribiendo
        if (timeoutRef.current) clearTimeout(timeoutRef.current);

        timeoutRef.current = setTimeout(async () => {
            try {
                // 1. Forzamos la búsqueda dentro de Arica agregándolo al texto
                const queryArica = `${query}, Arica`;
                
                // 2. Extraemos el cerco geográfico (viewbox) directamente de tu configuración base
                // Formato Nominatim: viewbox=lon_min,lat_max,lon_max,lat_min
                const viewbox = "-70.40,-18.38,-70.22,-18.57";
                
                // 3. Petición estricta a Nominatim (bounded=1 obliga a que esté dentro del viewbox)
                const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(queryArica)}&countrycodes=cl&viewbox=${viewbox}&bounded=1&limit=5`;

                const res = await fetch(url);
                const data = await res.json();
                
                setSugerencias(data);
            } catch (error) {
                console.error("Error buscando ubicación:", error);
            }
        }, 500);

        // Cleanup function al desmontar
        return () => clearTimeout(timeoutRef.current);
    }, [query]);

    /**
     * Maneja la acción de seleccionar un lugar desde la lista desplegable.
     * Actualiza el texto del input, oculta la lista y emite las coordenadas al mapa.
     * 
     * @param {Object} lugar - Objeto geográfico devuelto por la API de Nominatim.
     */
    const manejarSeleccion = (lugar) => {
        // Obtenemos solo el nombre principal ignorando el resto de la dirección (ej: "Hospital Regional")
        setQuery(lugar.display_name.split(",")[0]);
        setMostrarSugerencias(false);
        
        // Enviamos la data al componente padre (MapaView)
        if (setUbicacionBuscada) {
            setUbicacionBuscada({
                nombre: lugar.display_name,
                coordenadas: [parseFloat(lugar.lat), parseFloat(lugar.lon)]
            });
        }
    };

    return (
        <div className={styles.dropdownWrapper}>
            <div className={clsx(className, styles.contain)}>
                <Button
                    onClick={onClickMenu}
                    svgLucide={Menu}
                    buttonType={BUTTON_TYPE.OUTLINE}
                    buttonSize={BUTTON_SIZE.AUTO}
                    aria-label={t("navbar.menu")}
                    title={t("navbar.menu")}
                />
                
                <input
                    type={type ? type : "text"}
                    placeholder={t("navbar.inputSearch")}
                    className={styles.input}
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setMostrarSugerencias(true);
                    }}
                    onKeyDown={(e) => {
                        // Enter elige la primera sugerencia; Escape cierra la lista
                        if (e.key === "Enter" && sugerencias.length > 0) manejarSeleccion(sugerencias[0]);
                        if (e.key === "Escape") setMostrarSugerencias(false);
                    }}
                    onBlur={() => setTimeout(() => setMostrarSugerencias(false), 200)}
                    onFocus={() => setMostrarSugerencias(true)}
                    aria-label={t("navbar.inputSearch")}
                    enterKeyHint="search"
                    {...props}
                />

                <Button
                    svgLucide={Search}
                    buttonType={BUTTON_TYPE.OUTLINE}
                    buttonSize={BUTTON_SIZE.AUTO}
                    onClick={() => sugerencias.length > 0 && manejarSeleccion(sugerencias[0])}
                    aria-label={t("navbar.buscar")}
                    title={t("navbar.buscar")}
                />
            </div>

            {/* Renderizado condicional de la lista de sugerencias */}
            {mostrarSugerencias && query.length >= 3 && sugerencias.length > 0 && (
                <ul className={styles.dropdown}>
                    {sugerencias.map((lugar) => (
                        <li
                            key={lugar.place_id}
                            onClick={() => manejarSeleccion(lugar)}
                            className={styles.dropdownItem}
                        >
                            {/* Ícono usando la variable de color primario configurada en tu tema global */}
                            <MapPin size={18} color="var(--primary, #2563eb)" style={{ flexShrink: 0 }} />
                            <span className={styles.itemText}>
                                {lugar.display_name}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default InputSearch;