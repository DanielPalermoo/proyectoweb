const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const Producto = sequelize.define('Producto', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    nombre: {
        type: DataTypes.STRING,
        allowNull: false
    },
    descripcion: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    codigoBarra: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true
    },
    precioProveedor: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    monedaProveedor: {
        type: DataTypes.STRING,
        allowNull: true
    },
    precioLocal: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    stock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    },
    stockMinimo: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    },
    estado: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
}, {
    tableName: 'productos',
    timestamps: true
});

module.exports = Producto;