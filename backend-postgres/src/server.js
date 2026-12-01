import "dotenv/config";

import app from "./app.js";
import { configs } from "./config/index.js";
import { initDatabase } from "./db/init.js";

const PORT = configs.port;

const server = async () => {
    try {
        await initDatabase();

        app.listen(PORT, () => {
            console.log(`Servidor escuchando en el puerto ${PORT}`);
        });
    } catch (error) {
        console.error("Error iniciando la aplicacion:");
        console.error(error);

        process.exit(1);
    }
};

server();