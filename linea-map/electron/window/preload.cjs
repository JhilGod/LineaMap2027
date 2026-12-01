const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
    app: {
        close: () => ipcRenderer.invoke("app:close"),
        minimize: () => ipcRenderer.invoke("app:minimize"),
        maximize: () => ipcRenderer.invoke("app:maximize"),
        isMaximized: () => ipcRenderer.invoke("app:isMaximized"),

        onMaximizeChange: (callback) => {
            ipcRenderer.on(
                "window:maximized",
                (_, value) => callback(value)
            );
        }
    }
});