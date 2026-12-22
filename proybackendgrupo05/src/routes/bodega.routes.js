const express = require('express');
const router = express.Router();
const autCtrl = require('../controllers/auth.controller');

const {
    getBodegas,
    getBodegaById,
    createBodega,
    updateBodega,
    deleteBodega
} = require('../controllers/bodega.controller');

router.get ('/', getBodegas);
router.get ('/:id', getBodegaById);
router.post ('/', autCtrl.verifyToken,autCtrl.verifyRole('ADMIN', 'SUPERVISOR'), createBodega);
router.put ('/:id', autCtrl.verifyToken,autCtrl.verifyRole('ADMIN', 'SUPERVISOR'), updateBodega);
router.delete ('/:id', autCtrl.verifyToken,autCtrl.verifyRole('ADMIN'), deleteBodega);

module.exports = router;