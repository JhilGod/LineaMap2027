import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import es from "./locales/es.json";
import en from "./locales/en.json";

export const IDIOMAS = ["es", "en"];
const CLAVE_IDIOMA = "idioma";

/** Idioma guardado por el usuario o, si no hay, el del navegador. */
const idiomaInicial = () => {
    const guardado = localStorage.getItem(CLAVE_IDIOMA);
    if (IDIOMAS.includes(guardado)) return guardado;
    const navegador = (navigator.language || "es").slice(0, 2);
    return IDIOMAS.includes(navegador) ? navegador : "es";
};

i18n
  .use(initReactI18next)
  .init({
    lng: idiomaInicial(),
    fallbackLng: "es",

    resources: {
      es: { translation: es },
      en: { translation: en },
    },

    interpolation: {
      escapeValue: false,
    },
  });

i18n.on("languageChanged", (lng) => {
    localStorage.setItem(CLAVE_IDIOMA, lng);
    document.documentElement.lang = lng;
});
document.documentElement.lang = i18n.language;

export default i18n;
