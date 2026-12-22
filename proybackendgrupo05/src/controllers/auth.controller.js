const jwt = require('jsonwebtoken');
const authCtrl = {};

authCtrl.verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({message: 'No token provided'});
    }

    const token = authHeader.split(' ')[1];

    if(!token || token == 'null'){
        return res.status(401).json({ message: 'Invalid toke format'});
    }

    try{
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        req.empleadoId = payload.id;
        req.empleadoRol = payload.rol;
        next();
    }catch(error){
        return res.status(401).json({ message: 'Invalid or expired token'});
    }
}
authCtrl.verifyRole = (...rolesPermitidos) => {
    return (req, res, next) => {
        if (!rolesPermitidos.includes(req.empleadoRol)) {
            return res.status(403).json({
                message: 'No tiene permisos para realizar esta acción'
            });
        }

        next();
    };
};

module.exports = authCtrl;

