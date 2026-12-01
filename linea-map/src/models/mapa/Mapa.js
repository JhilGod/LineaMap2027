class Mapa_info {
    #maxBounds
    #center 
    #minZoom
    #maxZoom

    #calcularCentro(bounds) {
        const lat = (bounds[0][0] + bounds[1][0]) / 2;
        const lng = (bounds[0][1] + bounds[1][1]) / 2;
        return [lat, lng];
    }

    constructor(maxBounds, minZoom, maxZoom) {
        this.#maxBounds = maxBounds
        this.#center = this.#calcularCentro(maxBounds)
        this.#minZoom = minZoom
        this.#maxZoom = maxZoom
    }

    getMaxBounds = () => {
        return this.#maxBounds
    }
    
    getCenter = () => {
        return this.#center
    }

    getMinZoom = () => {
        return this.#minZoom
    }

    getMaxZoom = () => {
        return this.#maxZoom
    }
}

export default Mapa_info