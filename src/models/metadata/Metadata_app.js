import Mapa_info from "../mapa/Mapa";

class Metadata_app {
    #nombre;
    #mapa

    constructor(nombre, mapa_info) {
        this.#nombre = nombre;
        if (!(mapa_info instanceof Mapa_info)) {
            throw new Error("mapa_info debe ser una calse de Mapa_info")
        }

        this.#mapa = mapa_info;
    }

    getNombre() {
        return this.#nombre;
    }
    getMapa() {
        return this.#mapa
    }

}

export default Metadata_app;