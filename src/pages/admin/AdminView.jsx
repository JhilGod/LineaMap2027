// src/pages/admin/AdminView.jsx

import { useNavigate, NavLink, Outlet } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../../config/firebase";
import { Car, MapPin, LogOut, Wrench } from "lucide-react";
import styles from "./AdminView.module.css";
import Logo from "../../components/Logo/Logo";
import Button from "../../components/button/Button";
import { BUTTON_SIZE, BUTTON_TYPE, BUTTON_RADIUS, BUTTON_ANIMATION } from "../../components/button/Button.constants";

const AdminView = () => {
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await signOut(auth);
            navigate("/");
        } catch (error) {
            console.error("Error al cerrar sesión", error);
        }
    };

    return (
        <div className={styles["admin-layout"]}>
            <aside className={styles.sidebar}>
                <div className={styles["sidebar-header"]}>
                    <Logo />
                </div>
                <nav className={styles["nav-links"]}>
                    <NavLink 
                        to="/admin/lineas" 
                        className={({ isActive }) => isActive ? `${styles["nav-item"]} ${styles["nav-item-active"]}` : styles["nav-item"]}
                    >
                        <Car size={20} /> Líneas de Colectivos
                    </NavLink>
                    {/* Dejamos preparado el enlace para los paraderos */}
                    <NavLink 
                        to="/admin/paraderos" 
                        className={({ isActive }) => isActive ? `${styles["nav-item"]} ${styles["nav-item-active"]}` : styles["nav-item"]}
                    >
                        <MapPin size={20} /> Paraderos
                    </NavLink>
                    <NavLink 
                        to="/admin/mantenimiento" 
                        className={({ isActive }) => isActive ? `${styles["nav-item"]} ${styles["nav-item-active"]}` : styles["nav-item"]}
                    >
                        <Wrench size={20} /> Mantenimiento
                    </NavLink>
                </nav>
                <div className={styles["sidebar-footer"]}>
                    <Button 
                        text="Cerrar Sesión"
                        svgLucide={LogOut}
                        buttonType={BUTTON_TYPE.DANGER}
                        buttonSize={BUTTON_SIZE.MEDIUM}
                        buttonRadius={BUTTON_RADIUS.MEDIUM}
                        buttonAnimation={BUTTON_ANIMATION.SCALE}
                        style={{ width: "100%" }}
                        onClick={handleLogout}
                    />
                </div>
            </aside>

            {/* AQUÍ SE RENDERIZAN LAS RUTAS HIJAS (AdminLineas o AdminLineasForm) */}
            <main className={styles["main-content"]}>
                <Outlet />
            </main>
        </div>
    );
};

export default AdminView;