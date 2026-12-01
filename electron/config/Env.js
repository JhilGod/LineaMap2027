import { getEnv } from "./getEnv.js";

export const ENV = Object.freeze({
    MODE: getEnv("VITE_ENV")
});