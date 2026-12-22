const Empleado = require('../models/empleado');
const Sesion = require('../models/sesion');
const Auditoria = require('../models/auditoria');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { registrarAuditoria } = require('../services/auditoria.service');
const getEmpleados = async (req, res) => {
    try {
        const empleados = await Empleado.findAll({
            where: { estado: true }
        });
        res.json(empleados);
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener empleados',
            error: error.message
        });
    }
};

const getEmpleadosAll = async (req, res) => {
    try {
        const empleados = await Empleado.findAll();
        res.json(empleados);
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener empleados',
            error: error.message
        });
    }
};

const getEmpleadoById = async (req, res) => {
    try {
        const { id } = req.params;
        const empleado = await Empleado.findByPk(id);

        if (!empleado) {
            return res.status(404).json({ message: 'Empleado no encontrado' });
        }

        res.json(empleado);
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener empleado',
            error: error.message
        });
    }
};

const createEmpleado = async (req, res) => {
    try {
        const empleado = await Empleado.create(req.body);

        await registrarAuditoria({
            empleadoId: req.empleadoId,
            accion: 'CREATE',
            entidad: 'Empleado',
            entidadId: empleado.id,
            descripcion: `Creó empleado ${empleado.name} ${empleado.lastname}`
        });

        res.status(201).json({
            message: 'Empleado creado correctamente',
            empleado
        });
    } catch (error) {
        res.status(400).json({
            message: 'Error al crear empleado',
            error: error.message
        });
    }
};

const updateEmpleado = async (req, res) => {
    try {
        const { id } = req.params;
        const empleado = await Empleado.findByPk(id);

        if (!empleado) {
            return res.status(404).json({ message: 'Empleado no encontrado' });
        }

        await empleado.update(req.body);

        await registrarAuditoria({
            empleadoId: req.empleadoId,
            accion: 'UPDATE',
            entidad: 'Empleado',
            entidadId: empleado.id,
            descripcion: `Actualizó empleado ${empleado.name} ${empleado.lastname}`
        });

        res.json({
            message: 'Empleado actualizado correctamente',
            empleado
        });
    } catch (error) {
        res.status(400).json({
            message: 'Error al actualizar empleado',
            error: error.message
        });
    }
};

const deleteEmpleado = async (req, res) => {
    try {
        const { id } = req.params;
        const empleado = await Empleado.findByPk(id);

        if (!empleado) {
            return res.status(404).json({ message: 'Empleado no encontrado' });
        }

        await empleado.update({ estado: false });

        await registrarAuditoria({
            empleadoId: req.empleadoId,
            accion: 'DELETE',
            entidad: 'Empleado',
            entidadId: empleado.id,
            descripcion: `Desactivó empleado ${empleado.name} ${empleado.lastname}`
        });

        res.json({
            message: 'Empleado desactivado correctamente'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Error al desactivar empleado',
            error: error.message
        });
    }
};

const loginEmpleado = async (req, res) => {
    if(!req.body.email || !req.body.password){
        return res.status(400).json({ message: 'Email y contraseña son requeridos' });
    }

    try{
        const empleado = await Empleado.findOne({
            where: {
                email: req.body.email,
                estado: true
            }
        });

        if(!empleado){
            res.json({
                status: 0,
                message: 'not found'
            })
        }else{
            let validPassword = false;

            try {
                validPassword = await bcrypt.compare(req.body.password, empleado.password);
            } catch {
                validPassword = false;
            }

            // Compatibilidad temporal: migra contraseñas antiguas en texto plano a bcrypt.
            if (!validPassword && empleado.password === req.body.password) {
                empleado.password = req.body.password;
                await empleado.save();
                validPassword = true;
            }

            if(!validPassword){
                return res.status(401).json({
                    status: 0,
                    message: 'Credenciales inválidas'
                });
            }

            await Sesion.create({ empleadoId: empleado.id });
            const unToken = jwt.sign({id: empleado.id, rol: empleado.rol, email: empleado.email}, process.env.JWT_SECRET);
            res.json({
                status: 1,
                msg: 'succes',
                username: empleado.name,
                lastname: empleado.lastname,
                email: empleado.email,
                rol: empleado.rol,
                id: empleado.id,
                token: unToken
            })
        }
    }catch(error){
        console.error('Error en loginEmpleado:', error);
        res.status(500).json({
            status: 0,
            message: 'Error en login',
            error: error.message
        });
    }
}

const logoutEmpleado = async (req, res) => {
    try {
        const sesion = await Sesion.findOne({
            where: { empleadoId: req.empleadoId, fechaLogout: null },
            order: [['fechaLogin', 'DESC']]
        });

        if (!sesion) {
            return res.status(404).json({ message: 'No hay sesión activa' });
        }

        await sesion.update({ fechaLogout: new Date() });

        res.json({ message: 'Logout registrado' });
    } catch (error) {
        res.status(500).json({
            message: 'Error al registrar logout',
            error: error.message
        });
    }
};

const getHistorialLogins = async (req, res) => {
    try {
        const historial = await Sesion.findAll({
            include: {
                model: Empleado,
                as: 'empleado',
                attributes: ['id', 'name', 'lastname', 'email', 'rol']
            },
            order: [['fechaLogin', 'DESC']]
        });

        res.json(historial);
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener el historial de logins',
            error: error.message
        });
    }
};

const getAuditorias = async (req, res) => {
    try {
        const { empleadoId } = req.query;
        const where = {};
        if (empleadoId) where.empleadoId = empleadoId;

        const auditorias = await Auditoria.findAll({
            where,
            include: {
                model: Empleado,
                as: 'empleado',
                attributes: ['id', 'name', 'lastname', 'email', 'rol']
            },
            order: [['fecha', 'DESC']]
        });

        res.json(auditorias);
    } catch (error) {
        res.status(500).json({
            message: 'Error al obtener las auditorías',
            error: error.message
        });
    }
};
const loginGoogleJwt = async (req, res) => {
    if (!req.body.email) {
        return res.status(400).json({ message: 'Email es requerido' });
    }

    try {
        const empleado = await Empleado.findOne({
            where: {
                email: req.body.email,
                estado: true
            }
        });

        if (!empleado) {
            return res.json({
                status: 0,
                message: 'Empleado no autorizado'
            });
        }
        await Sesion.create({ empleadoId: empleado.id });
        const unToken = jwt.sign(
            {
                id: empleado.id,
                rol: empleado.rol,
                email: empleado.email
            },
            process.env.JWT_SECRET
        );

        res.json({
            status: 1,
            msg: 'success',
            username: empleado.name,
            lastname: empleado.lastname,
            email: empleado.email,
            rol: empleado.rol,
            id: empleado.id,
            token: unToken
        });

    } catch (error) {
        res.status(500).json({
            message: 'Error al iniciar sesión con Google',
            error: error.message
        });
    }
};
module.exports = {
    getEmpleados,
    getEmpleadosAll,
    getEmpleadoById,
    createEmpleado,
    updateEmpleado,
    deleteEmpleado,
    loginEmpleado,
    logoutEmpleado,
    getHistorialLogins,
    getAuditorias,
    loginEmpleado,
    loginGoogleJwt
};