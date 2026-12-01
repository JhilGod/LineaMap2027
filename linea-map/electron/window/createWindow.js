import { BrowserWindow } from "electron";
import { ENVIRONMENT } from "../enums/Environment.js";
import { CONFIG } from "../config/Config.js";

import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const createWindow = () => {
    const win = new BrowserWindow({
        frame: false,
        width: 1000,
        height: 700,
        webPreferences: {
            contextIsolation: true,
            nodeIntegration: false,
            preload: path.join(
                __dirname,
                "preload.cjs"
            )
        }
    });

    win.on("maximize", () => {
        win.webContents.send(
            "window:maximized",
            true
        );
    });

    win.on("unmaximize", () => {
        win.webContents.send(
            "window:maximized",
            false
        );
    });

    if (CONFIG.ENV.MODE === ENVIRONMENT.DEVELOPMENT) {
        win.loadURL("http://localhost:5173/");
    } else {
        win.loadFile(
            path.join(
                __dirname,
                "../../dist/index.html"
            )
        );
    }
    
    return win;
};