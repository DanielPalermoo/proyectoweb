const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const DetallePedido = sequelize.define('DetallePedido', {
    cantidad: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: { min: 1 }
    },
    estado: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true // Activo por defecto
    }
}, {
    tableName: 'detalle_pedidos',
    timestamps: false
});

module.exports = DetallePedido;