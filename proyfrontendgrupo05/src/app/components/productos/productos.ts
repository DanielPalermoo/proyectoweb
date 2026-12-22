import { Component, OnInit,ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {ProductoCreateDto,ProductoTablaDto,ProductoUpdateDto} from '../../models/producto';
import { Distribuidor } from '../../models/distribuidor';
import { ProductoService } from '../../services/producto.service';
import { DistribuidorService } from '../../services/distribuidor.service';
import { LoginApi } from '../../services/login-api';

declare const bootstrap: any;

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './productos.html'
})
export class ProductosComponent implements OnInit {

  productos: ProductoTablaDto[] = [];
  distribuidores: Distribuidor[] = [];

  filtro = '';

  productoCreate: ProductoCreateDto = this.nuevoProductoCreate();
  productoUpdate: ProductoUpdateDto = {};

  editando = false;
  idEditando?: number;

  mostrarModal = false;
  mensajeModal = '';

  guardando = false;

  constructor(
    private productoService: ProductoService,
    private distribuidorService: DistribuidorService,
    private cdr: ChangeDetectorRef,
    public loginApi: LoginApi
  ) {}

  ngOnInit(): void {
    this.cargarProductos();
    this.cargarDistribuidores();
  }

  nuevoProductoCreate(): ProductoCreateDto {
    return {
      codigoBarra: '',
      precioProveedor: 0,
      stock: 0,
      stockMinimo: 0,
      distribuidorId: 0
    };
  }

  get productosFiltrados(): ProductoTablaDto[] {
    const texto = this.filtro.toLowerCase().trim();

    if (!texto) return this.productos;

    return this.productos.filter(p =>
      p.nombre?.toLowerCase().includes(texto) ||
      p.codigoBarra?.toLowerCase().includes(texto) ||
      p.distribuidor?.nombre?.toLowerCase().includes(texto)
    );
  }

  cargarProductos(): void {
    this.productoService.getProductos().subscribe({
      next: data => {
        this.productos = data;
        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Error al cargar productos', err);
        this.cdr.detectChanges();
      }
    });
  }
  

  cargarDistribuidores(): void {
    this.distribuidorService.getDistribuidores().subscribe({
      next: data => {
        this.distribuidores = data;
        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Error al cargar distribuidores', err);
        this.cdr.detectChanges();
      }
    });
  }

  abrirModalNuevo(): void {
    this.editando = false;
    this.idEditando = undefined;
    this.productoCreate = this.nuevoProductoCreate();
    this.productoUpdate = {};
    this.abrirModal();
  }

  abrirModalEditar(producto: ProductoTablaDto): void {
    this.editando = true;
    this.idEditando = producto.id;

    this.productoUpdate = {
      precioProveedor: Number(producto.precioProveedor),
      stock: producto.stock,
      stockMinimo: producto.stockMinimo,
      distribuidorId: producto.distribuidorId
    };

    this.abrirModal();
  }

  abrirModal(): void {
    const modalElement = document.getElementById('productoModal');
    const modal = new bootstrap.Modal(modalElement);
    modal.show();

  }

  cerrarModal(): void {
    const modalElement = document.getElementById('productoModal');
    const modal = bootstrap.Modal.getInstance(modalElement);
    modal?.hide();
  }
  guardarProducto(): void {
    this.guardando = true;
    this.cdr.detectChanges();

    if (this.editando && this.idEditando) {
      this.actualizarProducto();
    } else {
      this.crearProducto();
    }
  }

  crearProducto(): void {
    const payload: ProductoCreateDto = {
      ...this.productoCreate,
      codigoBarra: this.sanitizeInput(this.productoCreate.codigoBarra),
    };

    this.productoService.createProducto(payload).subscribe({
      next: () => {
        this.mensajeModal = 'Producto guardado correctamente';
        this.mostrarModal = true;

        this.guardando = false;
        this.cargarProductos();
        this.cerrarModal();

        this.productoCreate = this.nuevoProductoCreate();
        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Error al crear producto', err);
        this.guardando = false;
        this.cdr.detectChanges();
      }
    });
  }

  actualizarProducto(): void {
    if (!this.idEditando) return;

    this.productoService.updateProducto(this.idEditando, this.productoUpdate).subscribe({
      next: () => {
        this.mensajeModal = 'Producto actualizado correctamente';
        this.mostrarModal = true;

        this.guardando = false;
        this.cargarProductos();
        this.cerrarModal();

        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Error al actualizar producto', err);
        this.guardando = false;
        this.cdr.detectChanges();
      }
    });
  }

  eliminarProducto(id?: number): void {
    if (!id) return;

    const confirmar = confirm('¿Seguro que desea eliminar este producto?');
    if (!confirmar) return;

    this.productoService.deleteProducto(id).subscribe({
      next: () => {
        this.mensajeModal = 'Producto eliminado correctamente';
        this.mostrarModal = true;

        this.cargarProductos();
        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Error al eliminar producto', err);
        this.cdr.detectChanges();
      }
    });
  }
  cerrarModalExito(): void {
    this.mostrarModal = false;
    this.cdr.detectChanges();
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

  generarQr(producto: ProductoTablaDto): string {
    const texto = `Producto ID: ${producto.id} | Nombre: ${producto.nombre} | Código: ${producto.codigoBarra}`;
    return `https://quickchart.io/qr?text=${encodeURIComponent(texto)}`;
  }
}