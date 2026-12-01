import { PLATFORM } from "../config/platform";


export const getPlatform = () => {
    // Electron
    if (
        window.electron ||
        navigator.userAgent.includes("Electron")
    ) {
        return PLATFORM.DESKTOP;
    }

    // Android WebView / Capacitor
    if (
        /Android/i.test(navigator.userAgent)
    ) {
        return PLATFORM.ANDROID;
    }
    
    // Navegador normal
    return PLATFORM.WEB;
};