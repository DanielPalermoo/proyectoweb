const express = require('express');
const router = express.Router();
const autCtrl = require('../controllers/auth.controller');

const {
    getProductos,
    getProductoById,
    createProducto,
    updateProducto,
    deleteProducto
} = require('../controllers/producto.controller');

router.get('/', getProductos);
router.get('/:id', getProductoById);
router.post('/', autCtrl.verifyToken,autCtrl.verifyRole('ADMIN', 'SUPERVISOR','EMPLEADO'), createProducto);
router.put('/:id', autCtrl.verifyToken,autCtrl.verifyRole('ADMIN', 'SUPERVISOR'), updateProducto);
router.delete('/:id', autCtrl.verifyToken,autCtrl.verifyRole('ADMIN', 'SUPERVISOR'), deleteProducto);

module.exports = router;