const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const Auditoria = sequelize.define('Auditoria', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    empleadoId: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    accion: {
        type: DataTypes.ENUM('CREATE', 'UPDATE', 'DELETE'),
        allowNull: false
    },
    entidad: {
        type: DataTypes.STRING,
        allowNull: false
    },
    entidadId: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    descripcion: {
        type: DataTypes.STRING,
        allowNull: true
    },
    fecha: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'auditorias',
    timestamps: false
});

module.exports = Auditoria;
