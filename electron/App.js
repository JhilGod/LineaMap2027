import dotenv from "dotenv";
dotenv.config();

import { app, session } from "electron";
import { createWindow } from "./window/createWindow.js";
import "./ipc/controls.ipc.js";

app.whenReady().then(() => {
    session.defaultSession.setPermissionCheckHandler(
        (webContents, permission) => {
            return permission === "geolocation";
        }
    );

    session.defaultSession.setPermissionRequestHandler(
        (webContents, permission, callback) => {
            callback(permission === "geolocation");
        }
    );
    createWindow();
});