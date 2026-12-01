// src/components/protected-route/ProtectedRoute.jsx

import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthProvider";

const ProtectedRoute = ({ children }) => {
    const { usuario } = useAuth();

    // Si no hay sesión en Firebase, lo expulsamos al Login
    if (!usuario) {
        return <Navigate to="/login" replace />;
    }

    // Si tiene sesión, renderizamos el contenido protegido (El panel admin)
    return children;
};

export default ProtectedRoute;