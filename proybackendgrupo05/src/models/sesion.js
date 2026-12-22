const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const Sesion = sequelize.define('Sesion', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    fechaLogin: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    fechaLogout: {
        type: DataTypes.DATE,
        allowNull: true
    }
}, {
    tableName: 'sesiones',
    timestamps: false
});

module.exports = Sesion;
