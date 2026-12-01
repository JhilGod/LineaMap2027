// src/App.jsx

import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import MapaView from "./pages/mapa/MapaView";
import ProtectedRoute from "./components/protected-route/ProtectedRoute";
import PantallaCarga from "./components/pantalla-carga/PantallaCarga";

// El login y el panel de administración (y Firebase Auth) se descargan solo
// cuando se visitan, así la vista pública, que usa todo el mundo, carga más rápido.
const AuthProvider = lazy(() => import("./context/AuthProvider").then((m) => ({ default: m.AuthProvider })));
const LoginView = lazy(() => import("./pages/auth/LoginView"));
const AdminView = lazy(() => import("./pages/admin/AdminView"));
const AdminLineas = lazy(() => import("./pages/admin/lineas/AdminLineas"));
const AdminLineasForm = lazy(() => import("./pages/admin/lineas/AdminLineasForm"));
const AdminParaderos = lazy(() => import("./pages/admin/paraderos/AdminParaderos"));
const AdminParaderosForm = lazy(() => import("./pages/admin/paraderos/AdminParaderosForm"));
const AdminMantenimiento = lazy(() => import("./pages/admin/mantenimiento/AdminMantenimiento"));

const App = () => {
    return (
        <BrowserRouter>
            <Suspense fallback={<PantallaCarga />}>
                <Routes>
                    <Route path="/" element={<MapaView />} />

                    {/* Rutas que necesitan la sesión del administrador */}
                    <Route element={<AuthProvider><Outlet /></AuthProvider>}>
                        <Route path="/login" element={<LoginView />} />

                        <Route path="/admin" element={<ProtectedRoute><AdminView /></ProtectedRoute>}>
                            <Route index element={<Navigate to="lineas" replace />} />

                            {/* CRUD de Líneas */}
                            <Route path="lineas" element={<AdminLineas />} />
                            <Route path="lineas/nueva" element={<AdminLineasForm />} />
                            <Route path="lineas/editar/:id" element={<AdminLineasForm />} />

                            {/* CRUD de Paraderos */}
                            <Route path="paraderos" element={<AdminParaderos />} />
                            <Route path="paraderos/nuevo" element={<AdminParaderosForm />} />
                            <Route path="paraderos/editar/:id" element={<AdminParaderosForm />} />

                            {/* Revisión y limpieza de datos */}
                            <Route path="mantenimiento" element={<AdminMantenimiento />} />
                        </Route>
                    </Route>

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Suspense>
        </BrowserRouter>
    );
};

export default App;
