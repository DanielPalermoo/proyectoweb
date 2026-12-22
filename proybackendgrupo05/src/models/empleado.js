const { DataTypes } = require ('sequelize');
const sequelize = require ('../../config/database');
const bcrypt = require('bcrypt');

const Empleado = sequelize.define('Empleado', {
    
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    lastname: {
        type: DataTypes.STRING,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            isEmail: true
        }
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false
    },
    rol: {
        type: DataTypes.ENUM('ADMIN', 'SUPERVISOR', 'EMPLEADO'),
        allowNull: false,
        defaultValue: 'EMPLEADO'
    },
        estado: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    }
}, {
    tableName: 'empleados',
    timestamps: true,
    hooks: {
        beforeCreate: async (empleado) => {
            empleado.password = await bcrypt.hash(empleado.password, 10);
        },
        beforeUpdate: async (empleado) => {
            if (empleado.changed('password')) {
                empleado.password = await bcrypt.hash(empleado.password, 10);
            }
        }
    }
})

module.exports = Empleado ;