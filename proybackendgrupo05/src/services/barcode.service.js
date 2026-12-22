const buscarProductoPorCodigo = async (codigoBarra) => {
    try {
        if (!codigoBarra) {
            throw new Error('Debe ingresar un código de barras');
        }

        const response = await fetch(
            `https://api.upcitemdb.com/prod/trial/lookup?upc=${codigoBarra}`
        );

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        const data = await response.json();

        if (data.code !== "OK" || data.total === 0) {
            return {
                nombre: "Producto desde API",
                descripcion: "Descripción no encontrada en API de código de barras"
            };
        }

        const item = data.items[0];

        return {
            nombre: item.title ?? "Producto desde API",
            descripcion: item.description ?? "",
            imagen: item.images?.[0] ?? null,
            marca: item.brand ?? null
        };

    } catch (error) {
        console.error("Error al consultar API de código de barras:", error.message);

        return {
            nombre: "Producto desde API",
            descripcion: "Descripción no encontrada en API de código de barras"
        };
    }
};

module.exports = {
    buscarProductoPorCodigo
};