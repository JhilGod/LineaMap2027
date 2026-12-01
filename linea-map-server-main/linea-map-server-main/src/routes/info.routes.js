import { Router } from "express";

const ruta_info = new Router();

ruta_info.get("/info", (req, res) => {
    console.log("ref query");

    res.json(req.query);
});

export default ruta_info;