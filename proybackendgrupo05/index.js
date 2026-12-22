require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sequelize = require('./config/database');
require('dotenv').config();
//Asociaciones entre clases
require('./src/models/associations');
//Rutas
const productoRoutes = require('./src/routes/producto.routes');
const distribuidorRoutes = require('./src/routes/distribuidor.routes');
const empleadoRoutes = require('./src/routes/empleado.routes');
const bodegaRoutes = require('./src/routes/bodega.routes');
const pedidoRoutes = require('./src/routes/pedido.routes');
const detallePedidoRoutes = require('./src/routes/detallePedido.routes');
const dashboardRoutes = require('./src/routes/dashboard.routes');
const apiRoutes = require('./src/routes/api.routes');



const app = express();

//middlewares
app.use(express.json({
    limit: '20mb'
}));

app.use(express.urlencoded({
    extended: true,
    limit: '20mb'
}));
app.use(cors({ origin: 'http://localhost:4200' }));

//Rutas
app.use('/api/productos', productoRoutes);
app.use('/api/distribuidores', distribuidorRoutes);
app.use('/api/empleados',  empleadoRoutes);
app.use('/api/bodegas', bodegaRoutes);
app.use('/api/pedidos', pedidoRoutes);
app.use('/api/detalles-pedidos', detallePedidoRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api', apiRoutes);

//setting
const PORT = process.env.PORT || 3000;
app.set('port', PORT);

sequelize.sync()
    .then(() => {
        console.log('Tablas de PostgreSQL sincronizadas');
        app.listen(app.get('port'), () => {
            console.log(`Server started on port`, app.get('port'));
        });
    })
    .catch(err => {
        console.error('No se pudo iniciar el servidor debido a un error en la BD:', err);
    });