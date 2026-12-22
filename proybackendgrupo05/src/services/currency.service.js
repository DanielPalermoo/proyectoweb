const convertirMoneda = async (from, to, amount) => {
    try {
        if (!from || !to || amount === undefined || amount === null) {
            throw new Error('Faltan datos para convertir moneda');
        }

        if (from === to) {
            return Number(amount);
        }

        const apiKey = process.env.APILAYER_API_KEY;

        const url = `https://api.apilayer.com/currency_data/convert?from=${from}&to=${to}&amount=${amount}`;

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                apikey: apiKey
            }
        });

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        const data = await response.json();

        if (!data || data.success === false) {
            throw new Error(data?.error?.info || 'Error en API de moneda');
        }

        return Number(data.result);

    } catch (error) {
        console.error('Error al convertir moneda:', error.message);
        return Number(amount); // fallback temporal
    }
};

module.exports = {
    convertirMoneda
};