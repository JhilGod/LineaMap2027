import { compare, hash } from "bcrypt";
import { AppError } from "../errors/AppError.js";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { admins } from "../models/Admins.js";
import { AuthError } from "../errors/auth.errors.js";
import { configs } from "../config/index.js";
import { signToken } from "../utils/jwt.js";

// POST /auth/login
export const login = asyncHandler(async (req, res) => {
    const { name, password } = req.body;

    const user = await admins.findOne({ where: { name } });
    if (!user) {
        throw new AppError("Credenciales invalidas", 401, AuthError.INVALID_CREDENTIALS);
    }

    const validPassword = await compare(password, user.password);
    if (!validPassword) {
        throw new AppError("Credenciales invalidas", 401, AuthError.INVALID_CREDENTIALS);
    }

    const token = signToken({ id: user.id, name: user.name, role: "admin" });

    return res.status(200).json({
        message: "Login correcto",
        token,
    });
});

// POST /auth/register
// Solo disponible en desarrollo (protegido por dev() en rutas)
export const register = asyncHandler(async (req, res) => {
    const { name, password } = req.body;

    const user = await admins.findOne({ where: { name } });
    if (user) {
        throw new AppError("El usuario ya existe", 409, AuthError.USER_ALREADY_EXISTS);
    }

    if (
        password.length < configs.admins.password.min ||
        password.length > configs.admins.password.max
    ) {
        throw new AppError(
            "Contraseña con formato incorrecto",
            400,
            AuthError.INVALID_PASSWORD_FORMAT
        );
    }

    const hashedPassword = await hash(password, parseInt(configs.admins.password.salt));
    await admins.create({ name, password: hashedPassword });

    return res.status(201).json({ message: "Registro correcto" });
});