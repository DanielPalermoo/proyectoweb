const { Op, fn, col, literal } = require('sequelize');

const {
    Producto,
    Distribuidor,
    Bodega,
    Empleado
} = require('../models/associations');


class DashboardService {

    static async getDatosExportables({ search = '', filters = {}, page = 1, limit = 1000, anio = new Date().getFullYear() } = {}) {
        const pagina = Number(page) || 1;
        const limite = Math.min(Number(limit) || 1000, 2000);

        const productosPaginados = await this.getProductosPaginados({
            page: pagina,
            limit: limite,
            search,
            estado: filters.estado,
            stock: filters.stock,
            distribuidor: filters.distribuidor,
            distribuidorId: filters.distribuidorId,
            stockMinimo: filters.stockMinimo,
            precioDesde: filters.precioDesde,
            precioHasta: filters.precioHasta
        });

        const [
            resumen,
            productosDistribuidor,
            estadoStock,
            entradasMensuales
        ] = await Promise.all([
            this.getResumenGeneral(),
            this.getProductosPorDistribuidor(),
            this.getEstadoStock(),
            this.getEntradasMensuales(anio)
        ]);

        return {
            resumen,
            graficos: {
                productosDistribuidor,
                estadoStock,
                entradasMensuales
            },
            productos: productosPaginados.datos.map(producto => ({
                id: producto.id,
                nombre: producto.nombre,
                codigoBarra: producto.codigoBarra || '-',
                distribuidor: producto.distribuidor?.nombre || producto['distribuidor.nombre'] || '-',
                stock: producto.stock,
                stockMinimo: producto.stockMinimo,
                precioLocal: producto.precioLocal || 0,
                createdAt: producto.createdAt
            }))
        };
    }

    static async getResumenGeneral() {

        const [
            totalProductos,
            productosActivos,
            productosInactivos,

            totalDistribuidores,
            distribuidoresActivos,
            distribuidoresInactivos,

            totalEmpleados,
            empleadosActivos,
            empleadosInactivos,

            totalBodegas,
            bodegasActivas,
            bodegasInactivas

        ] = await Promise.all([

            Producto.count(),

            Producto.count({
                where:{
                    estado:true
                }
            }),

            Producto.count({
                where:{
                    estado:false
                }
            }),

            Distribuidor.count(),

            Distribuidor.count({
                where:{
                    estado:true
                }
            }),

            Distribuidor.count({
                where:{
                    estado:false
                }
            }),

            Empleado.count(),

            Empleado.count({
                where:{
                    estado:true
                }
            }),

            Empleado.count({
                where:{
                    estado:false
                }
            }),

            Bodega.count(),

            Bodega.count({
                where:{
                    estado:true
                }
            }),

            Bodega.count({
                where:{
                    estado:false
                }
            })

        ]);

        return {

            productos:{
                total: totalProductos,
                activos: productosActivos,
                inactivos: productosInactivos
            },

            distribuidores:{
                total: totalDistribuidores,
                activos: distribuidoresActivos,
                inactivos: distribuidoresInactivos
            },

            empleados:{
                total: totalEmpleados,
                activos: empleadosActivos,
                inactivos: empleadosInactivos
            },

            bodegas:{
                total: totalBodegas,
                activas: bodegasActivas,
                inactivas: bodegasInactivas
            }

        };
    }

    static async getProductosPorDistribuidor(){

        const resultado = await Producto.findAll({

            attributes:[

                [
                    col('distribuidor.nombre'),
                    'distribuidor'
                ],

                [
                    fn(
                        'COUNT',
                        col('Producto.id')
                    ),
                    'cantidad'
                ]

            ],

            include:[

                {
                    model: Distribuidor,
                    as:'distribuidor',
                    attributes:[],
                    where: {
                        estado: true
                    }
                }

            ],

            where:{
                estado:true
            },

            group:[
                'distribuidor.id',
                'distribuidor.nombre'
            ],

            raw:true

        });

        return resultado.map(item=>({

            nombre:item.distribuidor,

            cantidad:Number(item.cantidad)

        }));

    }

    static async getEntradasMensuales(anio) {

        anio = Number(anio) || new Date().getFullYear();

        const meses = this.generarMesesAño(anio);

        const fechaInicio = new Date(
            anio,
            0,
            1,
            0,
            0,
            0
        );

        const fechaFin = new Date(
            anio + 1,
            0,
            1,
            0,
            0,
            0
        );

        const productos = await Producto.findAll({

            attributes:[
                'createdAt'
            ],

            where:{

                estado:true,

                createdAt:{
                    [Op.gte]: fechaInicio,
                    [Op.lt]: fechaFin
                }

            },

            raw:true

        });

        const conteoPorMes = productos.reduce(
            (acumulador, producto)=>{

                const fecha = new Date(producto.createdAt);

                const mes =
                    `${fecha.getFullYear()}-${String(
                        fecha.getMonth()+1
                    ).padStart(2,'0')}`;

                acumulador[mes] =
                    (acumulador[mes] || 0) + 1;

                return acumulador;

            },
            {}
        );

        return meses.map(mes=>({

            mes,

            cantidad:
                conteoPorMes[mes] || 0

        }));

    }

    static generarMesesAño(anio){

        const meses = [];

        for(let i = 0; i < 12; i++){

            meses.push(

                `${anio}-${String(i+1).padStart(2,'0')}`

            );

        }

        return meses;

    }

    static async getEstadoStock(){

        const productos = await Producto.findAll({

            attributes:[

                'stock',
                'stockMinimo'
            ],

            where:{
                estado:true
            },

            raw:true

        });

        let sinStock = 0;
        let stockBajo = 0;
        let stockNormal = 0;
        let stockAlto = 0;

        productos.forEach(producto => {

            if(producto.stock === 0){

                sinStock++;
            }
            else if(producto.stock <= producto.stockMinimo){

                stockBajo++;
            }
            else if(producto.stock < producto.stockMinimo * 2){

                stockNormal++;
            }
            else{
                stockAlto++;
            }

        });

        return [

            {
                estado:'Sin stock',
                cantidad:sinStock
            },

            {
                estado:'Stock bajo',
                cantidad:stockBajo
            },

            {
                estado:'Stock normal',
                cantidad:stockNormal
            },

            {
                estado:'Stock alto',
                cantidad:stockAlto
            }

        ];

    }

    static generarFiltroProductos({

        search = '',
        estado,
        stock,
        distribuidor,
        precioDesde,
        precioHasta

    }) {

        const where = {};

        if (estado === 'true' || estado === true) {

            where.estado = true;

        } else if (estado === 'false' || estado === false) {

            where.estado = false;

        } else {

            where.estado = true;

        }

        if (search) {

            where[Op.or] = [

                {
                    nombre: {
                        [Op.iLike]: `%${search}%`
                    }
                },

                {
                    codigoBarra: {
                        [Op.iLike]: `%${search}%`
                    }
                }

            ];

        }  

        const tieneDesde = precioDesde !== undefined && precioDesde !== '';
        const tieneHasta = precioHasta !== undefined && precioHasta !== '';

        if (tieneDesde || tieneHasta) {

            where.precioLocal = {};

            if (tieneDesde) {
                where.precioLocal[Op.gte] = precioDesde;
            }

            if (tieneHasta) {
                where.precioLocal[Op.lte] = precioHasta;
            }

        }

        switch (stock) {

            case 'sin':

                where.stock = 0;

                break;

            case 'bajo':

                where.stock = {

                    [Op.gt]: 0,

                    [Op.lte]: col('stockMinimo')

                };

                break;

            case 'normal':

                where.stock = {

                    [Op.gt]: col('stockMinimo'),

                    [Op.lt]: literal('"stockMinimo" * 2')

                };

                break;

            case 'alto':

                where.stock = {

                    [Op.gte]: literal('"stockMinimo" * 2')

                };

                break;

        }

        const include = [

            {
                model: Distribuidor,

                as: 'distribuidor',

                attributes: ['nombre'],

                where: {

                    estado: true

                },

                required: true

            }

        ];

        if (distribuidor) {

            include[0].where.nombre = distribuidor;

        }

        return {

            where,

            include

        };

    }

    static async getProductosPaginados({

        page = 1,
        limit = 10,
        search = '',
        estado,
        stock,
        distribuidor,
        distribuidorId,
        stockMinimo,
        precioDesde,
        precioHasta

    }) {
        
        const offset = (page - 1) * limit;

        const {

            where,

            include

        } = this.generarFiltroProductos({

            search,
            estado,
            stock,
            distribuidor,
            distribuidorId,
            stockMinimo,
            precioDesde,
            precioHasta

        });

        const resultado = await Producto.findAndCountAll({

            where,

            include,

            limit,

            offset,

            order: [

                ['createdAt', 'DESC']

            ]

        });

        return {

            total: resultado.count,

            pagina: Number(page),

            totalPaginas: Math.ceil(resultado.count / limit),

            datos: resultado.rows

        };

    }

    static async getDashboard(){

        const [

            resumen,

            productosDistribuidor,

            estadoStock,

            entradasMensuales

        ] = await Promise.all([

            this.getResumenGeneral(),

            this.getProductosPorDistribuidor(),

            this.getEstadoStock(),

            this.getEntradasMensuales()

        ]);

        return {

            resumen,

            graficos:{

                productosDistribuidor,

                estadoStock,

                entradasMensuales
            },

        };

    }

}

module.exports = DashboardService;