// src/App.jsx

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import MapaView from "./pages/mapa/MapaView";
import LoginView from "./pages/auth/LoginView";
import AdminView from "./pages/admin/AdminView";
import ProtectedRoute from "./components/protected-route/ProtectedRoute";
import AdminLineas from "./pages/admin/lineas/AdminLineas";
import AdminLineasForm from "./pages/admin/lineas/AdminLineasForm";
// IMPORTAMOS LOS NUEVOS COMPONENTES DE PARADEROS
import AdminParaderos from "./pages/admin/paraderos/AdminParaderos";
import AdminParaderosForm from "./pages/admin/paraderos/AdminParaderosForm";
import AdminMantenimiento from "./pages/admin/mantenimiento/AdminMantenimiento";

const App = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<MapaView />} />
                <Route path="/login" element={<LoginView />} />
                
                <Route path="/admin" element={<ProtectedRoute><AdminView /></ProtectedRoute>}>
                    <Route index element={<Navigate to="lineas" replace />} />
                    
                    {/* CRUD de Líneas */}
                    <Route path="lineas" element={<AdminLineas />} />
                    <Route path="lineas/nueva" element={<AdminLineasForm />} />
                    <Route path="lineas/editar/:id" element={<AdminLineasForm />} />

                    {/* CRUD de Paraderos (NUEVO) */}
                    <Route path="paraderos" element={<AdminParaderos />} />
                    <Route path="paraderos/nuevo" element={<AdminParaderosForm />} />
                    <Route path="paraderos/editar/:id" element={<AdminParaderosForm />} />

                    {/* Revisión y limpieza de datos */}
                    <Route path="mantenimiento" element={<AdminMantenimiento />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
};

export default App;