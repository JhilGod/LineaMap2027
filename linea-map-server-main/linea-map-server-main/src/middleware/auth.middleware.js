import { verifyToken } from "../utils/jwt.js";
import { AppError } from "../errors/AppError.js";
import { AuthError } from "../errors/auth.errors.js";

/**
 * Middleware que verifica el token JWT y carga req.user.
 * El token se espera en el header Authorization: Bearer <token>
 */
export const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError("Token no proporcionado", 401, AuthError.INVALID_CREDENTIALS);
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = verifyToken(token);
    req.user = decoded; // { id, name, role }
    next();
  } catch (error) {
    throw new AppError("Token invalido o expirado", 401, AuthError.INVALID_CREDENTIALS);
  }
};

/**
 * Middleware que solo permite acceso a administradores.
 * Debe usarse despues de `authenticate`.
 */
export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") {
    throw new AppError("Acceso solo para administradores", 403);
  }
  next();
};