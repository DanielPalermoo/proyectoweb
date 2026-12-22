const express = require('express');
const router = express.Router();
const autCtrl = require('../controllers/auth.controller');
const { getPedidos, getPedidoById, createPedido } = require('../controllers/pedido.controller');

router.get('/', getPedidos);
router.get('/:id', getPedidoById);
router.post('/', autCtrl.verifyToken,autCtrl.verifyRole('ADMIN', 'SUPERVISOR','EMPLEADO'), createPedido);

module.exports = router;