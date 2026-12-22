import { Component, OnInit, ChangeDetectorRef, ViewEncapsulation} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import Chart from 'chart.js/auto';

import { DashboardService } from '../../services/dashboard';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, NgxDatatableModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
  encapsulation: ViewEncapsulation.None
})
export class Dashboard implements OnInit {

  datos: any = {};

  resumen: any = {};

  cargando = true;

  error = false;

  graficoDistribuidor?: Chart;

  graficoStock?: Chart;

  graficoEntradasMensuales?: Chart;

  columnas = [
    { prop: 'nombre', name: 'Producto', flexGrow: 1, minWidth: 120, cellClass: 'col-texto' },
    { prop: 'distribuidor.nombre', name: 'Distribuidor', flexGrow: 1, minWidth: 100, cellClass: 'col-texto' },
    { prop: 'stock', name: 'Stock', flexGrow: 1, minWidth: 70, cellClass: 'text-center', headerClass: 'text-center' },
    { prop: 'precioLocal', name: 'Precio', flexGrow: 1, minWidth: 80, cellClass: 'text-right', headerClass: 'text-right' }
  ];

  mensajesTabla = {
    emptyMessage: ''
  };

  anioSeleccionado = new Date().getFullYear();

  filas: any[] = [];
  
  totalRegistros = 0;

  pagina = 1;

  limite = 10;

  busqueda = '';

  stock = '';

  distribuidor = '';

  precioDesde = '';

  precioHasta = '';

  distribuidores: any[] = [];

  constructor(
    private dashboardService: DashboardService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.cargarDashboard();

    this.cargarDistribuidores();

    this.cargarProductos();

  }

  cargarDashboard(): void {

    this.cargando = true;
    this.error = false;

    this.dashboardService.getDashboard().subscribe({

      next: (response) => {

        this.datos = response.data;
      
        this.resumen = response.data.resumen;
      
        this.cargando = false;
      
        this.cdr.detectChanges();
      
        queueMicrotask(() => {
      
          this.crearGraficoDistribuidor();
      
          this.crearGraficoStock();
      
          this.crearGraficoEntradasMensuales();
      
        });
      
      },

      error: (err) => {

        console.error(err);

        this.error = true;

        this.cargando = false;

      }

    });

  }

  cargarProductos(): void {

    this.dashboardService.getProductos(
            this.pagina,
        
            this.limite,
        
            this.sanitizeInput(this.busqueda),
        
            this.stock,
        
            this.sanitizeInput(this.distribuidor),
        
            this.sanitizeInput(this.precioDesde),
        
            this.sanitizeInput(this.precioHasta)
        
        ).subscribe({
  
          next: (response: any) => {
  
            this.filas = response.data.datos;
  
            this.totalRegistros = response.data.total;

            this.cdr.detectChanges();
  
          },
  
          error: (err) => {
  
            console.error(err);
  
          }
  
        });
  
  }

  cambiarPagina(event: any): void {

    this.pagina = event.offset + 1;
  
    this.cargarProductos();
  
  }

  crearGraficoDistribuidor(): void {

    const canvas = document.getElementById('graficoDistribuidor') as HTMLCanvasElement;

    if (!canvas) {
      return;
    }

    this.graficoDistribuidor?.destroy();

    const datos = this.datos.graficos.productosDistribuidor;

    this.graficoDistribuidor = new Chart(canvas, {

      type: 'pie',

      data: {

        labels: datos.map((d: any) => d.nombre),

        datasets: [
          {
            data: datos.map((d: any) => d.cantidad)
          }
        ]

      },

      options: {

        responsive: true,

        plugins: {

          legend: {

            position: 'bottom'

          }

        }

      }

    });

  }

  crearGraficoStock(): void {

    const canvas = document.getElementById('graficoStock') as HTMLCanvasElement;

    if (!canvas) {
      return;
    }

    this.graficoStock?.destroy();

    const datos = this.datos.graficos.estadoStock;

    this.graficoStock = new Chart(canvas, {

      type: 'bar',

      data: {

        labels: datos.map((d: any) => d.estado),

        datasets: [
          {
            label: 'Productos',
            data: datos.map((d: any) => d.cantidad)
          }
        ]

      },

      options: {

        responsive: true,

        scales: {

          y: {

            beginAtZero: true,

            ticks: {

              precision: 0

            }

          }

        },

        plugins: {

          legend: {

            display: false

          }

        }

      }

    });

  }

  crearGraficoEntradasMensuales(): void {

    const canvas = document.getElementById('graficoEntradasMensuales') as HTMLCanvasElement;

    if (!canvas) {
      return;
    }

    this.graficoEntradasMensuales?.destroy();

    this.dashboardService.getEntradasMensuales(this.anioSeleccionado).subscribe({
      next: (response: any) => {
        const datos = response.data;

        this.graficoEntradasMensuales = new Chart(canvas, {
          type: 'line',
          data: {
            labels: datos.map((d: any) => d.mes),
            datasets: [
              {
                label: 'Entradas mensuales',
                data: datos.map((d: any) => d.cantidad),
                borderColor: '#3498db',
                backgroundColor: 'rgba(52, 152, 219, 0.2)',
                fill: true,
                tension: 0.3
              }
            ]
          },
          options: {
            responsive: true,
            scales: {
              x: {
                title: {
                  display: true,
                  text: 'Mes'
                }
              },
              y: {
                beginAtZero: true,
                title: {
                  display: true,
                  text: 'Cantidad'
                },
                ticks: {
                  precision: 0
                }
              }
            },
            plugins: {
              legend: {
                display: false
              }
            }
          }
        });
      },
      error: (err) => {
        console.error('Error cargando entradas mensuales', err);
      }
    });

  }

  cambiarAnio(valor:number):void{

    this.anioSeleccionado = this.anioSeleccionado + valor;
    
    this.crearGraficoEntradasMensuales();
  
  }

  exportarExcel(): void {

    const params = this.obtenerParametrosExportacion();

    this.dashboardService.exportarExcel(params).subscribe({

      next: (response: any) => {
        this.descargarArchivo(response, 'inventario.xlsx');
      },

      error: (err) => {
        console.error('Error exportando Excel', err);
      }

    });

  }

  exportarPDF(): void {

    const body = {

        ...this.obtenerParametrosExportacion(),

        graficoDistribuidor:
            this.graficoDistribuidor?.toBase64Image(),

        graficoStock:
            this.graficoStock?.toBase64Image(),

        graficoEntradasMensuales:
            this.graficoEntradasMensuales?.toBase64Image()

    };

    this.dashboardService.exportarPDF(body).subscribe({

      next: (response: any) => {
        this.descargarArchivo(response, 'inventario.pdf');
      },

      error: (err) => {
        console.error('Error exportando PDF', err);
      }

    });

  }
  
  private obtenerParametrosExportacion(): any {

    const params: any = {
  
      search: this.sanitizeInput(this.busqueda),
  
      stock: this.stock,
  
      distribuidor: this.sanitizeInput(this.distribuidor),
  
      page: this.pagina,
  
      limit: this.limite,

      precioDesde: this.sanitizeInput(this.precioDesde),

      precioHasta: this.sanitizeInput(this.precioHasta),

      anio: this.anioSeleccionado
  
    };
  
    return params;
  
  }

  private sanitizeInput(str: string): string {
    if (!str) return '';
    const map: { [key: string]: string } = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return str.replace(/[&<>"']/g, (m) => map[m]);
  }

  private descargarArchivo(response: any, defaultFileName: string): void {
    if (!response || !response.body) {
      console.error('Respuesta inválida de exportación');
      return;
    }

    const contentType = response.headers?.get('Content-Type') || '';
    const contentDisposition = response.headers?.get('Content-Disposition') || '';
    const fileName = this.extraerNombreArchivo(contentDisposition) || defaultFileName;
    const blob = new Blob([response.body], { type: contentType });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);

    const exportFilters = response.headers?.get('X-Export-Filters');
    if (exportFilters) {
      console.log('Filtros aplicados en exportación:', exportFilters);
    }
  }

  private extraerNombreArchivo(contentDisposition: string | null): string | null {
    if (!contentDisposition) {
      return null;
    }

    const match = /filename\*=UTF-8''([^;\n\r]+)|filename="?([^;\n\r]+)"?/.exec(contentDisposition);
    return match ? decodeURIComponent(match[1] || match[2]) : null;
  }
  
  cargarDistribuidores(): void {

    this.dashboardService.getProductosDistribuidor().subscribe({
  
      next: (response: any) => {
  
        this.distribuidores = response.data;
  
      },
  
      error: (err) => {
  
        console.error(err);
  
      }
  
    });
  
  }

  aplicarFiltros(): void {

    this.pagina = 1;
  
    this.cargarProductos();
  
  }
  
  limpiarFiltros(): void {
  
    this.stock = '';
  
    this.distribuidor = '';
  
    this.precioDesde = '';
  
    this.precioHasta = '';
  
    this.busqueda = '';
  
    this.pagina = 1;
  
    this.cargarProductos();
  
  }

}