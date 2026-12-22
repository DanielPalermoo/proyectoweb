const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const Bodega = sequelize.define('Bodega', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    pasillo: {
        type: DataTypes.STRING,
        allowNull: false     // Ej: "A"
    },
    estanteria: {
        type: DataTypes.STRING,
        allowNull: false     // Ej: "03"
    },
    nivel: {
        type: DataTypes.INTEGER,
        allowNull: false     // Altura del estante (1 = piso)
    },
    posicion: {
        type: DataTypes.INTEGER,
        allowNull: false     // casillero dentro del nivel
    },
    estado: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
}, {
    tableName: 'bodegas',
    timestamps: false
});

module.exports = Bodega;