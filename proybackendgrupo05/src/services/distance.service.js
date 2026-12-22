class DireccionService {

    static async obtenerCoordenadas(direccion) {
    const url = `https://api.openrouteservice.org/geocode/search?text=${encodeURIComponent(direccion)}`;

    const response = await fetch(url, {
        headers: {
            Authorization: process.env.OPENROUTESERVICE_API_KEY
        }
    });

    if (!response.ok) {
        throw new Error(`Error de geocoding: ${response.status}`);
    }

    const data = await response.json();

    if (!data.features || data.features.length === 0) {
        throw new Error('No se encontraron coordenadas para la dirección');
    }

    return data.features[0].geometry.coordinates;
}

    static async calcularRuta(origen, destino) {
        const response = await fetch(
            'https://api.openrouteservice.org/v2/directions/driving-hgv',
            {
                method: 'POST',
                headers: {
                    Authorization: process.env.OPENROUTESERVICE_API_KEY,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    coordinates: [
                        origen,
                        destino
                    ]
                })
            }
        );

        if (!response.ok) {
            throw new Error(`Error de OpenRouteService: ${response.status}`);
        }

        const data = await response.json();
        const ruta = data.routes[0];

        return {
            distanciaKm: Number((ruta.summary.distance / 1000).toFixed(2)),
            duracionMinutos: Number((ruta.summary.duration / 60).toFixed(2))
        };
    }

    static calcularFechaEstimada(duracionMinutos) {
        const ahora = new Date();
        ahora.setMinutes(ahora.getMinutes() + Number(duracionMinutos));
        return ahora;
    }
}

module.exports = DireccionService;