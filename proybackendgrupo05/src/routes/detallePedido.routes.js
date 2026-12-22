const express = require('express');
const router = express.Router();
const autCtrl = require('../controllers/auth.controller');
const { 
    getDetallesByPedido, 
    updateDetalleCantidad, 
    deleteDetalleItem 
} = require('../controllers/detallePedido.controller');

router.get('/pedido/:pedidoId',autCtrl.verifyToken,autCtrl.verifyRole('ADMIN', 'SUPERVISOR','EMPLEADO'), getDetallesByPedido);
router.put('/pedido/:pedidoId/producto/:productoId', autCtrl.verifyToken, autCtrl.verifyRole('ADMIN', 'SUPERVISOR','EMPLEADO'), updateDetalleCantidad);
router.delete('/pedido/:pedidoId/producto/:productoId', autCtrl.verifyToken, autCtrl.verifyRole('ADMIN'), deleteDetalleItem);

module.exports = router;