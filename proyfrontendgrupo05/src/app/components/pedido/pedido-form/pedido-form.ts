import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PedidoService } from '../../../services/pedido.service';
import { ProductoService } from '../../../services/producto.service';
import { DistribuidorService } from '../../../services/distribuidor.service';
import { ProductoTablaDto } from '../../../models/producto';
import { PedidoCreateDto } from '../../../models/pedido';
import { EmpleadoService } from '../../../services/empleado-service';

interface ItemCarrito {
  productoId: number;
  nombre: string;
  cantidad: number;
}

@Component({
  selector: 'app-pedido-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './pedido-form.html',
  styleUrl: './pedido-form.css',
})
export class PedidoForm implements OnInit {
  empleadoId = Number(sessionStorage.getItem('id'));
  empleadoNombre = sessionStorage.getItem('username');
  empleadoApellido = sessionStorage.getItem('lastname');

  listaEmpleados: any[] = [];
  listaDistribuidores: any[] = [];
  listaProductos: ProductoTablaDto[] = [];

  distribuidorSeleccionadoId: string = '';

  productoSeleccionadoId: string = '';
  cantidadIngresada: number = 1;

  productosAgregados: ItemCarrito[] = [];

  constructor(
    private pedidoService: PedidoService,
    private productoService: ProductoService,
    private distribuidorService: DistribuidorService,
    private empleadoService: EmpleadoService
  ) { }

  ngOnInit(): void {
    this.productoService.getProductos().subscribe(data => this.listaProductos = data);
    this.distribuidorService.getDistribuidores().subscribe(data => this.listaDistribuidores = data);
  }

  // Agrega un producto de forma temporal al array local
  agregarProductoAlDetalle(): void {
    if (!this.productoSeleccionadoId || this.cantidadIngresada < 1) return;

    // Buscamos el producto en la lista tipada
    const prod = this.listaProductos.find(p => p.id === Number(this.productoSeleccionadoId));

    if (prod) {
      const existe = this.productosAgregados.find(item => item.productoId === prod.id);
      if (existe) {
        existe.cantidad += this.cantidadIngresada;
      } else {
        this.productosAgregados.push({
          productoId: prod.id,
          nombre: prod.nombre,
          cantidad: this.cantidadIngresada
        });
      }
      // Reset de controles de ítem
      this.productoSeleccionadoId = '';
      this.cantidadIngresada = 1;
    }
  }

  // Quita un producto de la vista previa antes de guardar
  eliminarProductoDelDetalle(index: number): void {
    this.productosAgregados.splice(index, 1);
  }

  // Envía el JSON estructurado final usando el PedidoService
  guardarPedidoReal(): void {
    if (!this.empleadoId || !this.distribuidorSeleccionadoId || this.productosAgregados.length === 0) {
      alert('Por favor, complete todos los campos y cargue al menos un producto.');
      return;
    }

    // Construimos el Payload usando ESTRICTAMENTE la estructura del PedidoCreateDto
    const payload: PedidoCreateDto = {
      empleadoId: Number(this.empleadoId),
      distribuidorId: Number(this.distribuidorSeleccionadoId),
      // Mapeamos lo del carrito local al formato que requiere el bulkCreate del backend
      productos: this.productosAgregados.map(item => ({
        productoId: item.productoId,
        cantidad: item.cantidad
      }))
    };

    // Al estar tipado, si le pifiamos a una propiedad acá, Angular no compilaría
    this.pedidoService.createPedido(payload).subscribe({
      next: (res) => {
        alert(`¡Pedido N° ${res.pedido.id} impactado con éxito en Postgres!`);
        this.productosAgregados = [];
        this.distribuidorSeleccionadoId = '';
      },
      error: (err) => {
        alert('Error en el servidor: ' + err.error.message);
      }
    });
  }
}
