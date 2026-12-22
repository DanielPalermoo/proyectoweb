const sequelize = require('../../config/database');
const Producto = require('./Producto');
const Distribuidor = require('./Distribuidor');
const Empleado = require('./empleado');
const Bodega = require('./bodega');
const Pedido = require('./pedido');
const DetallePedido = require('./detallePedido');
const Sesion = require('./sesion');
const Auditoria = require('./auditoria');

Distribuidor.hasMany(Producto, {
    foreignKey: 'distribuidorId',
    as: 'productos'
});

Producto.belongsTo(Distribuidor, {
    foreignKey: 'distribuidorId',
    as: 'distribuidor'
});

Producto.hasMany(Bodega, {
    foreignKey: 'productoId',
    as: 'ubicaciones'
});

Bodega.belongsTo(Producto, {
    foreignKey: 'productoId',
    as: 'producto'
});

Empleado.hasMany(Pedido, { 
    foreignKey: 'empleadoId', 
    as: 'pedidos' 
});

Pedido.belongsTo(Empleado, { 
    foreignKey: 'empleadoId', 
    as: 'empleado' 
});

Distribuidor.hasMany(Pedido, { 
    foreignKey: 'distribuidorId', 
    as: 'pedidos' 
});

Pedido.belongsTo(Distribuidor, { 
    foreignKey: 'distribuidorId', 
    as: 'distribuidor' 
});

Pedido.hasMany(DetallePedido, { 
    foreignKey: 'pedidoId', 
    as: 'detalles', 
    onDelete: 'CASCADE' 
});

DetallePedido.belongsTo(Pedido, { 
    foreignKey: 'pedidoId', 
    as: 'pedido' 
});

Producto.hasMany(DetallePedido, { 
    foreignKey: 'productoId', 
    as: 'detalles_pedido' 
});

DetallePedido.belongsTo(Producto, {
    foreignKey: 'productoId',
    as: 'producto'
});

Empleado.hasMany(Sesion, {
    foreignKey: 'empleadoId',
    as: 'sesiones'
});

Sesion.belongsTo(Empleado, {
    foreignKey: 'empleadoId',
    as: 'empleado'
});

Empleado.hasMany(Auditoria, {
    foreignKey: 'empleadoId',
    as: 'auditorias'
});

Auditoria.belongsTo(Empleado, {
    foreignKey: 'empleadoId',
    as: 'empleado'
});

module.exports = {
    sequelize,
    Producto,
    Distribuidor,
    Empleado,
    Bodega,
    Pedido,
    DetallePedido,
    Sesion,
    Auditoria
};