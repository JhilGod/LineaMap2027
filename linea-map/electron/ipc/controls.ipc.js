import { BrowserWindow, ipcMain } from "electron";

ipcMain.handle("app:close", (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    win?.close();
});

ipcMain.handle("app:minimize", (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    win?.minimize();
});

ipcMain.handle("app:maximize", (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win) return false;
    if (win.isMaximized()) {
        win.unmaximize();
        return false;
    }
    win.maximize();
    return true;
});

ipcMain.handle("app:isMaximized", (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    return win?.isMaximized() ?? false;
});

export const registerWindowEvents = (win) => {
    win.on("maximize", () => {
        win.webContents.send("window:maximized", true);
    });

    win.on("unmaximize", () => {
        win.webContents.send("window:maximized", false);
    });
}