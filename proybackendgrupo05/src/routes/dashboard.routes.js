const express = require('express');
const router = express.Router();

const {
    getDashboard,
    getResumen,
    getProductosPorDistribuidor,
    getEstadoStock,
    getEntradasMensuales,    
    getProductosPaginados,
    getInventarioExportable

} = require('../controllers/dashboard.controller');

router.get('/', getDashboard);

router.get('/resumen', getResumen);

router.get('/productos-distribuidor',getProductosPorDistribuidor);

router.get('/estado-stock',getEstadoStock);

router.get('/entradas-mensuales',getEntradasMensuales);

router.get('/productos',getProductosPaginados);

router.get('/export-data',getInventarioExportable);


const ExportController = require('../controllers/export.controller');

router.get('/export/excel',ExportController.exportarExcel);

router.post('/export/pdf',ExportController.exportarPDF);

module.exports = router;