const DashboardService = require('../services/dashboard.service');

class DashboardController {

    static async getDashboard(req, res){

        try {

            const dashboard =
                await DashboardService.getDashboard();

            return res.status(200).json({

                success:true,

                data:dashboard

            });

        } catch(error){

            console.error(
                'Error obteniendo dashboard:',
                error
            );

            return res.status(500).json({

                success:false,

                message:
                    'Error interno obteniendo dashboard',

                error:error.message

            });

        }

    }

    static async getResumen(req,res){

        try{

            const resumen =
                await DashboardService
                    .getResumenGeneral();

            return res.status(200).json({

                success:true,

                data:resumen

            });

        }catch(error){

            console.error(
                'Error obteniendo resumen:',
                error
            );

            return res.status(500).json({

                success:false,

                message:
                'Error interno obteniendo resumen',

                error:error.message

            });

        }

    }


    static async getEntradasMensuales(req,res){

        try{

            const { anio } = req.query;

            const datos =
                await DashboardService
                .getEntradasMensuales(anio);

            return res.status(200).json({

                success:true,

                data:datos

            });

        }catch(error){

            console.error(error);

            return res.status(500).json({

                success:false,

                message:
                'Error obteniendo entradas mensuales',

                error:error.message

            });

        }

    }

    static async getProductosPorDistribuidor(
        req,
        res
    ){

        try{

            const datos =
                await DashboardService
                .getProductosPorDistribuidor();

            return res.status(200).json({

                success:true,

                data:datos

            });

        }catch(error){

            console.error(error);

            return res.status(500).json({

                success:false,

                message:
                'Error obteniendo productos por distribuidor',

                error:error.message

            });

        }

    }

    static async getEstadoStock(req,res){

        try{

            const datos =
                await DashboardService
                .getEstadoStock();

            return res.status(200).json({

                success:true,

                data:datos

            });

        }catch(error){

            console.error(error);

            return res.status(500).json({

                success:false,

                message:
                'Error obteniendo estado del stock',

                error:error.message

            });

        }

    }

    static async getProductosPaginados(
        req,
        res
    ){

        try{

            const {

                page,
                limit,
                search,
                stock,
                distribuidor,
                precioDesde,
                precioHasta

            } = req.query;

            const resultado =
                await DashboardService
                .getProductosPaginados({

                    page,
                    limit,
                    search,
                    stock,
                    distribuidor,
                    precioDesde,
                    precioHasta

                });

            return res.status(200).json({

                success:true,

                data:resultado

            });

        }catch(error){

            console.error(
                'Error tabla dashboard:',
                error
            );

            return res.status(500).json({

                success:false,

                message:
                    'Error obteniendo productos',

                error:error.message

            });

        }

    }

    static async getInventarioExportable(
        req,
        res
    ){

        try{

            const datos =
                await DashboardService
                .getInventarioExportable();

            return res.status(200).json({

                success:true,

                data:datos

            });

        }catch(error){

            console.error(error);

            return res.status(500).json({

                success:false,

                message:
                'Error obteniendo datos exportables',

                error:error.message

            });

        }

    }

}

module.exports = DashboardController;