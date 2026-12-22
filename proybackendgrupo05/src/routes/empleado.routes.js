const empleadoCtrl = require('../controllers/empleado.controllers');
const autCtrl = require('./../controllers/auth.controller');
const express = require('express');
const router = express.Router();

router.get('/', autCtrl.verifyToken,autCtrl.verifyRole('ADMIN'), empleadoCtrl.getEmpleados);
router.get('/todos', autCtrl.verifyToken, empleadoCtrl.getEmpleadosAll);
router.get('/historial-login', autCtrl.verifyToken, empleadoCtrl.getHistorialLogins);
router.get('/auditorias', autCtrl.verifyToken, empleadoCtrl.getAuditorias);
router.post('/', autCtrl.verifyToken,autCtrl.verifyRole('ADMIN'), empleadoCtrl.createEmpleado);
router.post('/login-jwt', empleadoCtrl.loginEmpleado);
router.post('/login-google-jwt', empleadoCtrl.loginGoogleJwt);
router.get('/:id', autCtrl.verifyToken,autCtrl.verifyRole('ADMIN'), empleadoCtrl.getEmpleadoById);
router.put('/delete/:id', autCtrl.verifyToken,autCtrl.verifyRole('ADMIN'), empleadoCtrl.deleteEmpleado);
router.put('/:id', autCtrl.verifyToken,autCtrl.verifyRole('ADMIN'), empleadoCtrl.updateEmpleado);
router.post('/logout', autCtrl.verifyToken, empleadoCtrl.logoutEmpleado);




module.exports = router;