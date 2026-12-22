const DashboardService = require('../services/dashboard.service');
const ExportService = require('../services/export.service');

class ExportController {
    
    static parseFiltros(req) {

        const filtros = {};

        const {
            search,
            estado,
            distribuidor,
            stock,
            precioDesde,
            precioHasta,
            page,
            limit,
            anio
        } = req.query;

        if (search?.trim()) {
            filtros.search = search.trim();
        }

        if (estado) {
            filtros.estado = estado;
        }

        if (stock) {
            filtros.stock = stock;
        }

        if (distribuidor) {
            filtros.distribuidor = distribuidor;
        }

        if (precioDesde != null && precioDesde !== '') {

            const valor = Number(precioDesde);

            if (!Number.isNaN(valor)) {
                filtros.precioDesde = valor;
            }

        }

        if (precioHasta != null && precioHasta !== '') {

            const valor = Number(precioHasta);

            if (!Number.isNaN(valor)) {
                filtros.precioHasta = valor;
            }

        }

        const pagina = Number(page);
        const limite = Number(limit);
        const anioSeleccionado = Number(anio);

        return {

            search: filtros.search || '',

            filters: filtros,

            page: Number.isInteger(pagina) && pagina > 0 ? pagina : 1,

            limit: Number.isInteger(limite) && limite > 0 ? limite : 1000,

            anio: Number(anioSeleccionado) ? anioSeleccionado : new Date().getFullYear()

        };

    }
    
    static async exportarExcel(req, res) {
        try {
            const { search, filters, page, limit, anio } = ExportController.parseFiltros(req);

            const datosExportacion = await DashboardService.getDatosExportables({
                search,
                filters,
                page,
                limit,
                anio
            });

            const archivo = await ExportService.generarExcelInventario(datosExportacion);
            const filtrosTexto = Object.entries(filters)
                .filter(([, value]) => value !== undefined && value !== '' && value !== null)
                .map(([key, value]) => `${key}=${value}`)
                .join(', ');
            const nombreArchivo = `dashboard-inventario-${new Date().toISOString().slice(0, 10)}.xlsx`;

            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename=${nombreArchivo}`);
            res.setHeader('X-Export-Filters', filtrosTexto);

            return res.send(archivo);
        } catch (error) {
            console.error('Error exportando Excel:', error);
            return res.status(500).json({
                success: false,
                message: 'Error generando archivo Excel',
                error: error.message
            });
        }
    }

    static async exportarPDF(req, res) {

        try {

            const {

                search = '',
                stock = '',
                distribuidor = '',
                precioDesde = '',
                precioHasta = '',
                page = 1,
                limit = 10,
                anio = new Date().getFullYear(),

                graficoDistribuidor,
                graficoStock,
                graficoEntradasMensuales

            } = req.body;

            const filters = {};

            if (stock) {
                filters.stock = stock;
            }

            if (distribuidor) {
                filters.distribuidor = distribuidor;
            }

            if (precioDesde !== '') {
                filters.precioDesde = Number(precioDesde);
            }

            if (precioHasta !== '') {
                filters.precioHasta = Number(precioHasta);
            }

            const datosExportacion =
                await DashboardService.getDatosExportables({

                    search,

                    filters,

                    page,

                    limit,

                    anio

                });

            const archivo =
                await ExportService.generarPDFInventario(

                    datosExportacion,

                    {

                        graficoDistribuidor,

                        graficoStock,

                        graficoEntradasMensuales

                    }

                );

            res.setHeader(
                'Content-Type',
                'application/pdf'
            );

            res.setHeader(
                'Content-Disposition',
                `attachment; filename=dashboard-inventario-${new Date().toISOString().slice(0,10)}.pdf`
            );

            return res.send(archivo);

        } catch (error) {

            console.error('Error exportando PDF:', error);

            return res.status(500).json({

                success: false,

                message: 'Error generando PDF',

                error: error.message

            });

        }

    }

}

module.exports = ExportController;
