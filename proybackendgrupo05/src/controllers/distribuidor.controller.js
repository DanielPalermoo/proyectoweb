const { Distribuidor, Producto } = require('../models/associations');
const { registrarAuditoria } = require('../services/auditoria.service');

const getDistribuidores = async (req, res) => {
    try {
        const distribuidores = await Distribuidor.findAll({
            where: { estado: true },
            include: {
                model: Producto,
                as: 'productos'
            }
        });

        res.json(distribuidores);
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener distribuidores',
            error: error.message
        });
    }
};

const getDistribuidorById = async (req, res) => {
    try {
        const { id } = req.params;

        const distribuidor = await Distribuidor.findByPk(id, {
            include: {
                model: Producto,
                as: 'productos'
            }
        });

        if (!distribuidor) {
            return res.status(404).json({ message: 'Distribuidor no encontrado' });
        }

        res.json(distribuidor);
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener distribuidor',
            error: error.message
        });
    }
};

const createDistribuidor = async (req, res) => {
    try {
        const distribuidor = await Distribuidor.create(req.body);

        await registrarAuditoria({
            empleadoId: req.empleadoId,
            accion: 'CREATE',
            entidad: 'Distribuidor',
            entidadId: distribuidor.id,
            descripcion: `Creó distribuidor ${distribuidor.nombre}`
        });

        res.status(201).json({
            message: 'Distribuidor creado correctamente',
            distribuidor
        });
    } catch (error) {
        res.status(400).json({
            message: 'Error al crear distribuidor',
            error: error.message
        });
    }
};

const updateDistribuidor = async (req, res) => {
    try {
        const { id } = req.params;

        const distribuidor = await Distribuidor.findByPk(id);

        if (!distribuidor) {
            return res.status(404).json({ message: 'Distribuidor no encontrado' });
        }

        await distribuidor.update(req.body);

        await registrarAuditoria({
            empleadoId: req.empleadoId,
            accion: 'UPDATE',
            entidad: 'Distribuidor',
            entidadId: distribuidor.id,
            descripcion: `Actualizó distribuidor ${distribuidor.nombre}`
        });

        res.json({
            message: 'Distribuidor actualizado correctamente',
            distribuidor
        });
    } catch (error) {
        res.status(400).json({
            message: 'Error al actualizar distribuidor',
            error: error.message
        });
    }
};

const deleteDistribuidor = async (req, res) => {
    try {
        const { id } = req.params;

        const distribuidor = await Distribuidor.findByPk(id);

        if (!distribuidor) {
            return res.status(404).json({ message: 'Distribuidor no encontrado' });
        }

        await distribuidor.update({ estado: false });

        await registrarAuditoria({
            empleadoId: req.empleadoId,
            accion: 'DELETE',
            entidad: 'Distribuidor',
            entidadId: distribuidor.id,
            descripcion: `Desactivó distribuidor ${distribuidor.nombre}`
        });

        res.json({
            message: 'Distribuidor desactivado correctamente'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error al desactivar distribuidor',
            error: error.message
        });
    }
};

module.exports = {
    getDistribuidores,
    getDistribuidorById,
    createDistribuidor,
    updateDistribuidor,
    deleteDistribuidor
};