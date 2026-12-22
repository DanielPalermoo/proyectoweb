import { CommonModule } from '@angular/common';
import { Component, OnInit , ChangeDetectorRef} from '@angular/core';
import { PedidoService } from '../../../services/pedido.service';
import { PedidoTablaDto } from '../../../models/pedido';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-pedido-list',
  imports: [CommonModule, RouterModule],
  templateUrl: './pedido-list.html',
  styleUrl: './pedido-list.css',
})
export class PedidoList implements OnInit{

  listaPedidos: PedidoTablaDto[] = [];
  cargando: boolean = true;

  constructor(private pedidoService: PedidoService,
  private cdr: ChangeDetectorRef) {}
  
  ngOnInit(): void {
    this.obtenerPedidosBD();
    console.log('ngOnInit ejecutado');
  }

  obtenerPedidosBD(): void {
    this.pedidoService.getPedidos().subscribe({
      next: (data) => {
        console.log('Pidiendo pedidos al backend...',data);
        this.listaPedidos = data;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al traer el listado:', err);
        this.cargando = false;
        alert('No se pudo conectar con el servidor para traer los pedidos.');
        this.cdr.detectChanges();
      }
    });
  }

  // Función auxiliar para calcular el monto total de un pedido sumando sus detalles
  calcularTotalPedido(pedido: PedidoTablaDto): number {
    return pedido.detalles.reduce((total, item) => {
      // Como precioLocal viene de Sequelize como string/decimal, lo casteamos a Number
      const precio = Number(item.producto?.precioLocal) || 0;
      return total + (precio * item.cantidad);
    }, 0);
  }
}
