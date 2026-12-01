import { Router } from "express";
import ruta_auth from "./auth.routes.js";
import ruta_info from "./info.routes.js";
import ruta_city from "./city.routes.js";
import ruta_lines from "./lines.routes.js";
import ruta_carrier from "./carrier.routes.js";
import ruta_company from "./company.routes.js";

const routes = Router();

routes.use(ruta_auth);
routes.use(ruta_city);
routes.use(ruta_lines);
routes.use(ruta_carrier);
routes.use(ruta_company);
routes.use(ruta_info);

export default routes;