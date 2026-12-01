import { getEnv } from "./env.js";

export const configs = {
    mode: getEnv("MODE"),
    port: getEnv("PORT"),
    jwt: {
        secret: getEnv("JWT_SECRET"),
        expiresIn: getEnv("JWT_EXPIRES_IN") || "2h",
    },
    admins: {
        password: {
            salt: getEnv("PASSWORD_SALT"),
            max: getEnv("PASSWORD_MAX"),
            min: getEnv("PASSWORD_MIN"),
        },
    },
};