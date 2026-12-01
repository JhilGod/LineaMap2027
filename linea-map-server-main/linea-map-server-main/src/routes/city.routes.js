import { Router } from "express";
import { getCities, getCity, createCity } from "../controllers/city.controller.js";
import { authenticate, requireAdmin } from "../middleware/auth.middleware.js";

const ruta_city = new Router();

ruta_city.get("/cities", getCities);
ruta_city.get("/cities/:id", getCity);
ruta_city.post("/cities", authenticate, requireAdmin, createCity);

export default ruta_city;