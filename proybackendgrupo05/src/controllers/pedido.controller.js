const { Pedido, DetallePedido, Empleado, Distribuidor, Producto, sequelize } = require('../models/associations');
const DireccionService = require('../services/distance.service');
const CalendarService = require('../services/calendar.service');

const getPedidos = async (req, res) => {
    try {
        const pedidos = await Pedido.findAll({
            include: [
                { model: Empleado, as: 'empleado', attributes: ['id', 'name'] },
                { model: Distribuidor, as: 'distribuidor', attributes: ['id', 'nombre'] },
                {
                    model: DetallePedido,
                    as: 'detalles',
                    include: [{ model: Producto, as: 'producto', attributes: ['id', 'nombre', 'precioLocal'] }]
                }
            ]
        });

        res.json(pedidos);
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener pedidos',
            error: error.message
        });
    }
};

const getPedidoById = async (req, res) => {
    try {
        const { id } = req.params;

        const pedido = await Pedido.findByPk(id, {
            include: [
                { model: Empleado, as: 'empleado', attributes: ['id', 'name'] },
                { model: Distribuidor, as: 'distribuidor', attributes: ['id', 'nombre'] },
                {
                    model: DetallePedido,
                    as: 'detalles',
                    include: [{ model: Producto, as: 'producto', attributes: ['id', 'nombre', 'precioLocal'] }]
                }
            ]
        });

        if (!pedido) {
            return res.status(404).json({ message: 'Pedido no encontrado' });
        }

        res.json(pedido);
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener pedido',
            error: error.message
        });
    }
};

const createPedido = async (req, res) => {
    const t = await sequelize.transaction();

    try {
        const { empleadoId, distribuidorId, productos } = req.body;

        if (!productos || productos.length === 0) {
            return res.status(400).json({ message: 'Un pedido debe contener al menos un producto en su detalle' });
        }
        const distribuidor = await Distribuidor.findByPk(distribuidorId);
         if (!distribuidor) {
            return res.status(404).json({
                message: 'Distribuidor no encontrado'
            });
        }
        const coordenadasBodega = [-65.299816,-24.18687];
        let fechaEstimadaLlegada = null;
        try {
            const direccionDistribuidor = `${distribuidor.direccion}, ${distribuidor.pais}`;

            const coordenadasDistribuidor = await DireccionService.obtenerCoordenadas(
                direccionDistribuidor
            );

            const ruta = await DireccionService.calcularRuta(
                coordenadasDistribuidor,
                coordenadasBodega
            );

            fechaEstimadaLlegada = DireccionService.calcularFechaEstimada(
                ruta.duracionMinutos
            );

        } catch (errorRuta) {
            console.error('No se pudo calcular fecha estimada:', errorRuta.message);
        }
        
        const pedido = await Pedido.create({
            empleadoId,
            distribuidorId,
            fechaEstimadaLlegada
        }, { transaction: t });

        const detallesMapeados = productos.map(p => ({
            pedidoId: pedido.id,
            productoId: p.productoId,
            cantidad: p.cantidad
        }));

        await DetallePedido.bulkCreate(detallesMapeados, { transaction: t });

        await t.commit();

        // Dispara el agendamiento automático en Google Calendar de forma asíncrona
        if (fechaEstimadaLlegada) {
            CalendarService.agendarEntregaPedido(pedido.id, distribuidor.nombre, fechaEstimadaLlegada);
        }

        res.status(201).json({
            message: 'Pedido creado correctamente',
            pedido
        });
    } catch (error) {
        await t.rollback();
        res.status(400).json({
            message: 'Error al crear pedido',
            error: error.message
        });
    }
};

module.exports = {
    getPedidos,
    getPedidoById,
    createPedido
};