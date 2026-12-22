const limpiarHtml = (texto) => {
    return texto
        .replace(/<[^>]*>/g, '')
        .replace(/\s+/g, ' ')
        .trim();
};
const traducirTexto = async (texto, target = 'es', source = 'en') => {
    try {
        if (!texto || texto.trim() === '') {
            return '';
        }

        const response = await fetch('https://deep-translate1.p.rapidapi.com/language/translate/v2', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-rapidapi-key': process.env.RAPIDAPI_KEY,
                'x-rapidapi-host': 'deep-translate1.p.rapidapi.com'
            },
            body: JSON.stringify({
                q: texto,
                source,
                target
            })
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data?.message || `Error HTTP: ${response.status}`);
        }

        const translatedText = data?.data?.translations?.translatedText;

        let textoTraducido = '';

        if (Array.isArray(translatedText)) {
            textoTraducido = translatedText.join(' ');
        } else {
            textoTraducido = translatedText || texto;
        }

        return limpiarHtml(textoTraducido);

    } catch (error) {
        console.error('Error al traducir texto:', error.message);
        return texto;
    }
};

module.exports = {
    traducirTexto
};