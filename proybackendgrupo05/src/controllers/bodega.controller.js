const { Bodega, Producto } = require('../models/associations');
const { registrarAuditoria } = require('../services/auditoria.service');

const getBodegas = async (req, res) => {
    try {
        const { productoId } = req.query;
        const where = { estado: true };
        if (productoId) where.productoId = productoId;

        const bodegas = await Bodega.findAll({
            where,
            include: [{
                model: Producto,
                as: 'producto'
            }]
        });
        res.json(bodegas);
    } catch (error) {
        res.status(500).json({ 
            message: 'Error al obtener bodegas',
            error: error.message
        });
    }
};

const getBodegaById = async (req, res) => {
    try {
        const { id } = req.params;
        const bodega = await Bodega.findByPk(id, {
            include: [{
                model: Producto,
                as: 'producto'
            }]
        });
        if (!bodega) {
            return res.status(404).json({ message: 'Bodega no encontrada' });
        }
        res.json(bodega);
    } catch (error) {
        res.status(500).json({ 
            message: 'Error al obtener la bodega',
            error: error.message
        });
    }
};

const createBodega = async (req, res) => {
    try {
        const { 
            pasillo, 
            estanteria, 
            nivel, 
            posicion,
            productoId
        } = req.body;

        const producto = await Producto.findByPk(productoId);

        if (!producto) {
            return res.status(404).json({ 
                message: 'Producto no encontrado' 
            });
        }
        if (!producto.estado) {
            return res.status(400).json({ 
                message: 'El producto está inactivo y no puede ser asignado a una bodega' 
            });
        }

        const bodega = await Bodega.create({
            pasillo,
            estanteria,
            nivel,
            posicion,
            productoId
        });

        await registrarAuditoria({
            empleadoId: req.empleadoId,
            accion: 'CREATE',
            entidad: 'Bodega',
            entidadId: bodega.id,
            descripcion: `Creó bodega ${bodega.id}`
        });

        res.status(201).json({
            message: 'Bodega creada correctamente',
            bodega
        });
    } catch (error) {
        res.status(400).json({ 
            message: 'Error al crear la bodega',
            error: error.message
        });
    }
};

const updateBodega = async (req, res) => {
    try {
        const { id } = req.params;
        const bodega = await Bodega.findByPk(id);

        if (!bodega) {
            return res.status(404).json({ message: 'Bodega no encontrada' });
        }

        await bodega.update(req.body);

        await registrarAuditoria({
            empleadoId: req.empleadoId,
            accion: 'UPDATE',
            entidad: 'Bodega',
            entidadId: bodega.id,
            descripcion: `Actualizó bodega ${bodega.id}`
        });

        res.json({
            message: 'Bodega actualizada correctamente',
            bodega
        });
    } catch (error) {
        res.status(400).json({ 
            message: 'Error al actualizar la bodega',
            error: error.message
        });
    }
};

const deleteBodega = async (req, res) => {
    try {
        const { id } = req.params;
        const bodega = await Bodega.findByPk(id);

        if (!bodega) {
            return res.status(404).json({ message: 'Bodega no encontrada' });
        }

        await bodega.update({ estado: false });

        await registrarAuditoria({
            empleadoId: req.empleadoId,
            accion: 'DELETE',
            entidad: 'Bodega',
            entidadId: bodega.id,
            descripcion: `Desactivó bodega ${bodega.id}`
        });

        res.json({
            message: 'Bodega desactivada correctamente'
        });

    } catch (error) {
        res.status(400).json({ 
            message: 'Error al desactivar la bodega',
            error: error.message
        });
    }
};

module.exports = {
    getBodegas,
    getBodegaById,
    createBodega,
    updateBodega,
    deleteBodega
};

