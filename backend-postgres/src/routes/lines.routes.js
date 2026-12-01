import { Router } from "express";
import {
  getLinesByCity,
  getLineById,
  createLine,
  updateLine,
  deleteLine,
  getLineStreets,
} from "../controllers/line.controller.js";
import { authenticate, requireAdmin } from "../middleware/auth.middleware.js";
import {
  validateCityExists,
  validateGeometryWithinCity,
  validateCarrierExists,
  validateLineIntersectsStreets,
} from "../middleware/line.middleware.js";

const ruta_lines = new Router();

ruta_lines.get("/cities/:cityId/lines", validateCityExists, getLinesByCity);
ruta_lines.get("/lines/:id", getLineById);
ruta_lines.get("/lines/:id/streets", getLineStreets);

ruta_lines.post(
  "/lines",
  authenticate,
  requireAdmin,
  validateCityExists,
  validateCarrierExists,
  validateGeometryWithinCity,
  validateLineIntersectsStreets,
  createLine
);

ruta_lines.put(
  "/lines/:id",
  authenticate,
  requireAdmin,
  validateCityExists,
  validateCarrierExists,
  validateGeometryWithinCity,
  updateLine
);

ruta_lines.delete("/lines/:id", authenticate, requireAdmin, deleteLine);

export default ruta_lines;