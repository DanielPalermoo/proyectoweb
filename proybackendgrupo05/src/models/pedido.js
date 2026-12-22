const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const Pedido = sequelize.define('Pedido', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    fechaEstimadaLlegada:{
        type: DataTypes.DATE,
        allowNull: false
    }
}, {
    tableName: 'pedidos',
    timestamps: true
});

module.exports = Pedido;
