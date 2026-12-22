const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');

class ExportService {

    static formatearResumen(resumen) {        
        return [
            ['Reporte', 'Dashboard de inventario'],
            ['Fecha generación', new Date().toLocaleString('es-PE')],
            
            ['Total productos', resumen?.productos?.total || 0],
            ['Productos activos', resumen?.productos?.activos || 0],
            ['Productos inactivos', resumen?.productos?.inactivos || 0],
            
            ['Total distribuidores', resumen?.distribuidores?.total || 0],
            ['Distribuidores activos', resumen?.distribuidores?.activos || 0],
            ['Distribuidores inactivos', resumen?.distribuidores?.inactivos || 0],
            
            ['Total empleados', resumen?.empleados?.total || 0], 
            ['Empleados activos', resumen?.empleados?.activos || 0],
            ['Empleados inactivos', resumen?.empleados?.inactivos || 0],
            
            ['Total bodegas', resumen?.bodegas?.total || 0], 
            ['Bodegas activas', resumen?.bodegas?.activas || 0],
            ['Bodegas inactivas', resumen?.bodegas?.inactivas || 0]            
        ];
    }
    
    static nombreMes(mes) {
        const nombres = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
        const partes = String(mes).split('-');
        const indice = partes.length === 2 ? Number(partes[1]) - 1 : -1;
        return nombres[indice] || String(mes);
    }

    static async generarExcelInventario(datosExportacion) {
        const { resumen, graficos, productos = [], filtrosAplicados = {} } = datosExportacion || {};
        const workbook = new ExcelJS.Workbook();
        workbook.creator = 'Sistema Gestión Inventario';
        workbook.created = new Date();

        const resumenSheet = workbook.addWorksheet('Resumen');
        resumenSheet.columns = [
            { header: 'Campo', key: 'campo', width: 35 },
            { header: 'Valor', key: 'valor', width: 45 }
        ];

        this.formatearResumen(resumen).forEach(fila => {
            resumenSheet.addRow({ campo: fila[0], valor: fila[1] });
        });

        resumenSheet.getRow(1).font = { bold: true };
        resumenSheet.getRow(1).alignment = { horizontal: 'center' };
        resumenSheet.views = [{ state: 'frozen', ySplit: 1 }];
        resumenSheet.autoFilter = { from: 'A1', to: 'B1' };

        const graficosSheet = workbook.addWorksheet('Graficos');
        graficosSheet.columns = [
            { header: 'Campo', key: 'campo', width: 30 },
            { header: 'Etiqueta', key: 'etiqueta', width: 30 },
            { header: 'Cantidad', key: 'cantidad', width: 15 }
        ];
        (graficos?.productosDistribuidor || []).forEach(item => {
            graficosSheet.addRow({ campo: 'Productos por Distribuidor', etiqueta: item.nombre, cantidad: item.cantidad });
        });
        (graficos?.estadoStock || []).forEach(item => {
            graficosSheet.addRow({ campo: 'Estado del Stock', etiqueta: item.estado, cantidad: item.cantidad });
        });
        (graficos?.entradasMensuales || []).forEach(item => {
            graficosSheet.addRow({ campo: 'Entradas mensuales', etiqueta: ExportService.nombreMes(item.mes), cantidad: item.cantidad });
        });
        graficosSheet.getRow(1).font = { bold: true };
        graficosSheet.getRow(1).alignment = { horizontal: 'center' };
        graficosSheet.autoFilter = { from: 'A1', to: 'C1' };

        const productosSheet = workbook.addWorksheet('Productos');
        productosSheet.columns = [
            { header: 'ID', key: 'id', width: 10 },
            { header: 'Producto', key: 'nombre', width: 35 },
            { header: 'Código Barra', key: 'codigoBarra', width: 20 },
            { header: 'Distribuidor', key: 'distribuidor', width: 25 },
            { header: 'Stock', key: 'stock', width: 12 },
            { header: 'Stock Mínimo', key: 'stockMinimo', width: 15 },
            { header: 'Precio Local', key: 'precioLocal', width: 15 },
            { header: 'Fecha creación', key: 'createdAt', width: 20 }
        ];

        (productos || []).forEach(producto => {
            productosSheet.addRow({
                id: producto.id,
                nombre: producto.nombre,
                codigoBarra: producto.codigoBarra || '-',
                distribuidor: producto.distribuidor || '-',
                stock: producto.stock,
                stockMinimo: producto.stockMinimo,
                precioLocal: producto.precioLocal || 0,
                createdAt: producto.createdAt ? new Date(producto.createdAt).toLocaleString('es-PE') : '-'
            });
        });

        productosSheet.getRow(1).font = { bold: true };
        productosSheet.getRow(1).alignment = { horizontal: 'center' };
        productosSheet.getColumn('precioLocal').numFmt = '$#,##0.00';
        productosSheet.views = [{ state: 'frozen', ySplit: 1 }];
        productosSheet.autoFilter = { from: 'A1', to: 'H1' };

        return await workbook.xlsx.writeBuffer();
    }

    static async generarPDFInventario(
        datosExportacion = {},
        {
            graficoDistribuidor,
            graficoStock,
            graficoEntradasMensuales
        } = {}
    ) {

        const {
            resumen = {},
            productos = []
        } = datosExportacion;

        const doc = new PDFDocument({
            size: 'A4',
            margin: 40,
            bufferPages: true
        });

        const chunks = [];

        doc.on('data', chunk => {
            chunks.push(chunk);
        });

        const pdfPromise = new Promise((resolve, reject) => {
            doc.on('end', () => {
                resolve(Buffer.concat(chunks));
            });
            doc.on('error', reject);
        });

        const colorPrimary = '#1f4e79';
        const colorAccent = '#4f81bd';
        const colorText = '#223647';
        const colorMuted = '#6b7280';
        const colorDivider = '#cbd5e1';
        const colorHeader = '#f8fafc';

        const left = 40;
        const right = doc.page.width - 40;
        const pageHeight = doc.page.height - 40;
        const pageWidth = doc.page.width - 80;

        const formatCurrency = value => {
            const numero = Number(value || 0);
            return `$${numero.toLocaleString('es-PE', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            })}`;
        };

        const drawDivider = (y, color = colorDivider) => {
            doc
                .moveTo(left, y)
                .lineTo(right, y)
                .lineWidth(0.7)
                .strokeColor(color)
                .stroke();
        };

        const drawSectionTitle = (title, y) => {
            doc
                .font('Helvetica-Bold')
                .fontSize(14)
                .fillColor(colorPrimary)
                .text(title, left, y);

            drawDivider(y + 16);
        };

        const drawSummaryCard = (titulo, items, x, y, width, height) => {
            doc
                .rect(x, y, width, height)
                .lineWidth(0.8)
                .strokeColor(colorDivider)
                .fillOpacity(0.95)
                .fillAndStroke(colorHeader, colorDivider);

            doc
                .font('Helvetica-Bold')
                .fontSize(10)
                .fillColor(colorPrimary)
                .text(titulo, x + 12, y + 10);

            doc
                .font('Helvetica')
                .fontSize(9)
                .fillColor(colorText);

            items.forEach((item, index) => {
                doc.text(item, x + 12, y + 31 + (index * 13));
            });
        };

        const drawChartCard = (base64, titulo, x, y, width, height) => {
            doc
                .font('Helvetica-Bold')
                .fontSize(10)
                .fillColor(colorPrimary)
                .text(titulo, x, y);

            doc
                .rect(x, y + 14, width, height)
                .lineWidth(0.8)
                .strokeColor(colorDivider)
                .fillOpacity(0.95)
                .fillAndStroke(colorHeader, colorDivider);

            const imageY = y + 25;
            const imageWidth = width - 20;
            const imageHeight = height - 35;

            if (base64) {
                try {
                    const buffer = Buffer.from(
                        base64.replace(/^data:image\/\w+;base64,/, ''),
                        'base64'
                    );

                    doc.image(buffer, x + 10, imageY, {
                        fit: [imageWidth, imageHeight],
                        align: 'center'
                    });
                } catch (error) {
                    console.error(`Error cargando imagen "${titulo}"`, error);
                    doc
                        .font('Helvetica')
                        .fontSize(9)
                        .fillColor(colorMuted)
                        .text('Imagen no disponible', x + 10, imageY + 40);
                }
            } else {
                doc
                    .font('Helvetica')
                    .fontSize(9)
                    .fillColor(colorMuted)
                    .text('Sin gráfico disponible', x + 10, imageY + 40);
            }
        };

        const drawTableHeader = (y) => {
            const colWidths = [35, 170, 120, 45, 45, 70];
            const headers = ['ID', 'Producto', 'Distribuidor', 'Stock', 'Mín.', 'Precio'];
            let cursorX = left;

            doc
                .rect(left, y, pageWidth, 18)
                .fillOpacity(1)
                .fillAndStroke(colorPrimary, colorPrimary);

            doc
                .font('Helvetica-Bold')
                .fontSize(8)
                .fillColor('white');

            headers.forEach((header, index) => {
                const width = colWidths[index];
                const align = index >= 3 ? 'right' : 'left';
                doc.text(header, cursorX + 5, y + 4, {
                    width,
                    align
                });
                cursorX += width;
            });

            doc.fillColor(colorText);
        };

        const drawTableRow = (producto, y, index) => {
            const colWidths = [35, 170, 120, 45, 45, 70];
            const background = index % 2 === 0 ? '#f8fafc' : '#ffffff';
            let cursorX = left;

            doc
                .rect(left, y, pageWidth, 18)
                .lineWidth(0.5)
                .fillOpacity(1)
                .fillAndStroke(background, colorDivider);

            const values = [
                producto.id ?? '-',
                producto.nombre ?? '-',
                producto.distribuidor ?? '-',
                producto.stock ?? 0,
                producto.stockMinimo ?? 0,
                formatCurrency(producto.precioLocal)
            ];

            doc
                .font('Helvetica')
                .fontSize(8)
                .fillColor(colorText);

            values.forEach((valor, indexValue) => {
                const width = colWidths[indexValue];
                const align = indexValue >= 3 ? 'right' : 'left';
                doc.text(String(valor), cursorX + 5, y + 4, {
                    width,
                    align,
                    ellipsis: true
                });
                cursorX += width;
            });
        };

        const fecha = new Date();

        const fechaFormateada =
            `${fecha.toLocaleDateString('es-PE')}, ${fecha.toLocaleTimeString('es-PE', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            })}`;

        doc
            .font('Helvetica-Bold')
            .fontSize(22)
            .fillColor(colorPrimary)
            .text('REPORTE DE INVENTARIO', 0, 35, { align: 'center' });

        doc
            .font('Helvetica')
            .fontSize(10)
            .fillColor(colorMuted)
            .text('Sistema de Gestión de Inventario', 0, 62, { align: 'center' });

        doc
            .fontSize(9)
            .fillColor(colorMuted)
            .text(`Generado el ${fechaFormateada}`, left, 78);

        drawDivider(95);

        let y = 112;
        drawSectionTitle('RESUMEN GENERAL', y);
        y += 24;

        const cardWidth = 235;
        const cardHeight = 72;
        const gap = 20;

        drawSummaryCard(
            'Productos',
            [
                `Total: ${resumen?.productos?.total ?? 0}`,
                `Activos: ${resumen?.productos?.activos ?? 0}`,
                `Inactivos: ${resumen?.productos?.inactivos ?? 0}`
            ],
            left,
            y,
            cardWidth,
            cardHeight
        );

        drawSummaryCard(
            'Distribuidores',
            [
                `Total: ${resumen?.distribuidores?.total ?? 0}`,
                `Activos: ${resumen?.distribuidores?.activos ?? 0}`,
                `Inactivos: ${resumen?.distribuidores?.inactivos ?? 0}`
            ],
            left + cardWidth + gap,
            y,
            cardWidth,
            cardHeight
        );

        y += cardHeight + 15;

        drawSummaryCard(
            'Empleados',
            [
                `Total: ${resumen?.empleados?.total ?? 0}`,
                `Activos: ${resumen?.empleados?.activos ?? 0}`,
                `Inactivos: ${resumen?.empleados?.inactivos ?? 0}`
            ],
            left,
            y,
            cardWidth,
            cardHeight
        );

        drawSummaryCard(
            'Bodegas',
            [
                `Total: ${resumen?.bodegas?.total ?? 0}`,
                `Activas: ${resumen?.bodegas?.activas ?? 0}`,
                `Inactivas: ${resumen?.bodegas?.inactivas ?? 0}`
            ],
            left + cardWidth + gap,
            y,
            cardWidth,
            cardHeight
        );

        y += cardHeight + 30;
        drawSectionTitle('GRÁFICOS', y);
        y += 24;

        const chartWidth = 235;
        const chartHeight = 150;
        drawChartCard(
            graficoDistribuidor,
            'Productos por distribuidor',
            left,
            y,
            chartWidth,
            chartHeight
        );
        drawChartCard(
            graficoStock,
            'Estado del stock',
            left + chartWidth + gap,
            y,
            chartWidth,
            chartHeight
        );

        y += chartHeight + 24;

        if (graficoEntradasMensuales) {
            if (y + 175 > pageHeight) {
                doc.addPage();
                y = 55;
            }

            drawChartCard(
                graficoEntradasMensuales,
                'Entradas mensuales',
                left,
                y,
                pageWidth,
                180
            );
            y += 205;
        }

        if (y + 80 > pageHeight) {
            doc.addPage();
            y = 55;
        }

        drawSectionTitle('PRODUCTOS', y);
        y += 24;

        drawTableHeader(y);
        y += 18;

        productos.forEach((producto, index) => {
            if (y + 18 > pageHeight) {
                doc.addPage();
                y = 55;
                drawSectionTitle('PRODUCTOS', y);
                y += 24;
                drawTableHeader(y);
                y += 18;
            }

            drawTableRow(producto, y, index);
            y += 18;
        });

        if (!productos.length) {
            doc
                .font('Helvetica')
                .fontSize(9)
                .fillColor(colorMuted)
                .text('No hay productos para mostrar.', left, y + 8);
        }

        doc.end();

        return await pdfPromise;
    }

}

module.exports = ExportService;
