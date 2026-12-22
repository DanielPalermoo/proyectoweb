const { DetallePedido, Producto } = require('../models/associations');

const getDetallesByPedido = async (req, res) => {
    try {
        const { pedidoId } = req.params;

        const detalles = await DetallePedido.findAll({
            where: { pedidoId },
            include: {
                model: Producto,
                as: 'producto',
                attributes: ['id', 'nombre', 'precioLocal']
            }
        });

        res.json(detalles);
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener los detalles del pedido',
            error: error.message
        });
    }
};

const updateDetalleCantidad = async (req, res) => {
    try {
        const { pedidoId, productoId } = req.params;
        const { cantidad } = req.body;

        if (cantidad < 1) {
            return res.status(400).json({ message: 'La cantidad debe ser mayor o igual a 1' });
        }

        const detalle = await DetallePedido.findOne({
            where: { pedidoId, productoId }
        });

        if (!detalle) {
            return res.status(404).json({ message: 'El producto no forma parte de este pedido' });
        }

        await detalle.update({ cantidad });

        res.json({
            message: 'Cantidad actualizada correctamente',
            detalle
        });
    } catch (error) {
        res.status(400).json({
            message: 'Error al actualizar el detalle del pedido',
            error: error.message
        });
    }
};

const deleteDetalleItem = async (req, res) => {
    try {
        const { pedidoId, productoId } = req.params;

        const detalle = await DetallePedido.findOne({
            where: { pedidoId, productoId, estado: true }
        });

        if (!detalle) {
            return res.status(404).json({ message: 'El producto no existe o ya fue removido de este pedido' });
        }

        await detalle.update({ estado: false });

        res.json({
            message: 'Producto desactivado del pedido correctamente'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error al eliminar el producto del pedido',
            error: error.message
        });
    }
};

module.exports = {
    getDetallesByPedido,
    updateDetalleCantidad,
    deleteDetalleItem
};