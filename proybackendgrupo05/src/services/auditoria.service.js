const Auditoria = require('../models/auditoria');

const registrarAuditoria = async ({ empleadoId, accion, entidad, entidadId, descripcion }) => {
    try {
        await Auditoria.create({ empleadoId, accion, entidad, entidadId, descripcion });
    } catch (error) {
        console.error('Error al registrar auditoría:', error.message);
    }
};

module.exports = { registrarAuditoria };
