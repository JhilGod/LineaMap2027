// src/components/protected-route/ProtectedRoute.jsx

import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import PantallaCarga from "../pantalla-carga/PantallaCarga";

const ProtectedRoute = ({ children }) => {
    const { usuario, cargandoAuth } = useAuth();

    // Mientras Firebase revisa si hay sesión, mostramos la pantalla de carga
    if (cargandoAuth) {
        return <PantallaCarga />;
    }

    // Si no hay sesión, se envía al login
    if (!usuario) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

export default ProtectedRoute;
