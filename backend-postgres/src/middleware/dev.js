import { configs } from "../config/index.js";

export const dev = (handler) => {
    return async (req, res, next) => {
        if (configs.mode !== "DEV") {
            return res.status(404).json({
                error: "Ruta no encontrada"
            });
        }

        return handler(req, res, next);
    };
};