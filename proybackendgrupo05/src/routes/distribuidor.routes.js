const express = require('express');
const router = express.Router();
const autCtrl = require('./../controllers/auth.controller');

const {
    getDistribuidores,
    getDistribuidorById,
    createDistribuidor,
    updateDistribuidor,
    deleteDistribuidor
} = require('../controllers/distribuidor.controller');

router.get('/', getDistribuidores);
router.get('/:id', getDistribuidorById);
router.post('/', autCtrl.verifyToken,autCtrl.verifyRole('ADMIN', 'SUPERVISOR'), createDistribuidor);
router.put('/:id', autCtrl.verifyToken,autCtrl.verifyRole('ADMIN', 'SUPERVISOR'), updateDistribuidor);
router.delete('/:id', autCtrl.verifyToken,autCtrl.verifyRole('ADMIN'), deleteDistribuidor);

module.exports = router;