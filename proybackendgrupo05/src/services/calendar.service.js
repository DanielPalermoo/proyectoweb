const { google } = require('googleapis');
const path = require('path');
require('dotenv').config();
// Apuntamos al JSON que está en la raíz del backend
const KEY_FILE_PATH = process.env.GOOGLE_SERVICE_ACCOUNT_KEY_PATH
    ? path.resolve(process.env.GOOGLE_SERVICE_ACCOUNT_KEY_PATH)
    : path.join(__dirname, '../../google-service-account.json');
const CALENDAR_ID = process.env.GOOGLE_CALENDAR_ID;

const SCOPES = ['https://www.googleapis.com/auth/calendar.events'];

const auth = new google.auth.GoogleAuth({
    keyFile: KEY_FILE_PATH,
    scopes: SCOPES,
});

class CalendarService {
    static async agendarEntregaPedido(pedidoId, distribuidorNombre, fechaEstimada) {
        try {
            if (!fechaEstimada) {
                console.log('No se puede agendar en Calendar: La fecha estimada es nula.');
                return null;
            }

            const calendar = google.calendar({ version: 'v3', auth });

            // Configuramos el inicio (fecha estimada) y le damos 1 hora de duración para el bloque visual
            const startTime = new Date(fechaEstimada);
            const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); 

            const event = {
                summary: `Pedido N° ${pedidoId} - Entrega de Stock`,
                description: `Entrega programada para el distribuidor: ${distribuidorNombre}.\nGenerado automáticamente por el Sistema de Pedidos.`,
                start: {
                    dateTime: startTime.toISOString(),
                    timeZone: 'America/Argentina/Jujuy',
                },
                end: {
                    dateTime: endTime.toISOString(),
                    timeZone: 'America/Argentina/Jujuy',
                },
                reminders: {
                    useDefault: true
                }
            };

            const response = await calendar.events.insert({
                calendarId: CALENDAR_ID,
                resource: event,
            });

            console.log(`Evento creado en Google Calendar con éxito. ID: ${response.data.id}`);
            return response.data;

        } catch (error) {
            console.error('Error al insertar el evento en Google Calendar:', error.message);
            return null; // Retornamos null para que si falla Google, el pedido en la BD se cree igual
        }
    }
}

module.exports = CalendarService;