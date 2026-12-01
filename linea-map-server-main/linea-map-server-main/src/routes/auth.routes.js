import { Router } from "express";
import { login, register } from "../controllers/auth.controller.js";
import { dev } from "../middleware/dev.js";

const ruta_auth = new Router();

ruta_auth.post("/auth/login", login);
// Solo disponible en modo DEV
ruta_auth.post("/auth/register", dev(register));

export default ruta_auth;