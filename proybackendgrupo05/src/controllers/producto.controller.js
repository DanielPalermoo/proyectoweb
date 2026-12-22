const { Producto, Distribuidor } = require('../models/associations');
const { buscarProductoPorCodigo } = require('../services/barcode.service');
const { convertirMoneda } = require('../services/currency.service');
const { traducirTexto } = require('../services/translate.service');
const { registrarAuditoria } = require('../services/auditoria.service');

const getProductos = async (req, res) => {
    try {
        const productos = await Producto.findAll({
            where: { estado: true },
            include: {
                model: Distribuidor,
                as: 'distribuidor'
            }
        });

        res.json(productos);
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener productos',
            error: error.message
        });
    }
};

const getProductoById = async (req, res) => {
    try {
        const { id } = req.params;

        const producto = await Producto.findByPk(id, {
            include: {
                model: Distribuidor,
                as: 'distribuidor'
            }
        });

        if (!producto) {
            return res.status(404).json({ message: 'Producto no encontrado' });
        }

        res.json(producto);
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener producto',
            error: error.message
        });
    }
};

const createProducto = async (req, res) => {
    try {
        const {
            codigoBarra,
            precioProveedor,
            stock,
            stockMinimo,
            distribuidorId
        } = req.body;

        const distribuidor = await Distribuidor.findByPk(distribuidorId);

        if (!distribuidor) {
            return res.status(404).json({ message: 'Distribuidor no existe' });
        }

        if (!distribuidor.estado) {
            return res.status(400).json({
                message: 'No se puede crear un producto con un distribuidor inactivo'
            });
        }

        const datosProductoApi = await buscarProductoPorCodigo(codigoBarra);

        const descripcionTraducida = await traducirTexto(
            datosProductoApi.descripcion,
            'es',
            'en'
        );
        const monedaProveedor = distribuidor.moneda || 'ARS';
        const monedaLocal = 'ARS';

        const precioLocal = await convertirMoneda(
            monedaProveedor,
            monedaLocal,
            precioProveedor
        );

        const producto = await Producto.create({
            nombre: datosProductoApi.nombre,
            descripcion: descripcionTraducida,
            codigoBarra,
            precioProveedor,
            monedaProveedor,
            precioLocal: precioLocal,
            stock,
            stockMinimo,
            distribuidorId
        });

        await registrarAuditoria({
            empleadoId: req.empleadoId,
            accion: 'CREATE',
            entidad: 'Producto',
            entidadId: producto.id,
            descripcion: `Creó producto ${producto.nombre}`
        });

        res.status(201).json({
            message: 'Producto creado correctamente',
            producto
        });
    } catch (error) {
        res.status(400).json({
            message: 'Error al crear producto',
            error: error.message
        });
    }
};

const updateProducto = async (req, res) => {
    try {
        const { id } = req.params;

        const producto = await Producto.findByPk(id);

        if (!producto) {
            return res.status(404).json({ message: 'Producto no encontrado' });
        }

        const {
            precioProveedor,
            stock,
            stockMinimo,
            distribuidorId
        } = req.body;

        let monedaProveedor = producto.monedaProveedor;

        if (distribuidorId) {
            const distribuidor = await Distribuidor.findByPk(distribuidorId);

            if (!distribuidor) {
                return res.status(404).json({ message: 'Distribuidor no existe' });
            }

            if (!distribuidor.estado) {
                return res.status(400).json({
                    message: 'No se puede asignar un distribuidor inactivo'
                });
            }

            monedaProveedor = distribuidor.moneda;
        }

        await producto.update({
            precioProveedor,
            stock,
            stockMinimo,
            distribuidorId,
            monedaProveedor,
            precioLocal: await convertirMoneda(
                monedaProveedor,
                'ARS',
                precioProveedor
            )
        });

        await registrarAuditoria({
            empleadoId: req.empleadoId,
            accion: 'UPDATE',
            entidad: 'Producto',
            entidadId: producto.id,
            descripcion: `Actualizó producto ${producto.nombre}`
        });

        res.json({
            message: 'Producto actualizado correctamente',
            producto
        });
    } catch (error) {
        res.status(400).json({
            message: 'Error al actualizar producto',
            error: error.message
        });
    }
};

const deleteProducto = async (req, res) => {
    try {
        const { id } = req.params;

        const producto = await Producto.findByPk(id);

        if (!producto) {
            return res.status(404).json({ message: 'Producto no encontrado' });
        }

        await producto.update({ estado: false });

        await registrarAuditoria({
            empleadoId: req.empleadoId,
            accion: 'DELETE',
            entidad: 'Producto',
            entidadId: producto.id,
            descripcion: `Desactivó producto ${producto.nombre}`
        });

        res.json({
            message: 'Producto desactivado correctamente'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error al desactivar producto',
            error: error.message
        });
    }
};

module.exports = {
    getProductos,
    getProductoById,
    createProducto,
    updateProducto,
    deleteProducto
};