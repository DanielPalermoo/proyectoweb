import { Component, OnInit , ChangeDetectorRef} from '@angular/core';
import { PedidoDetalleTablaDto } from '../../models/pedido';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { DetallePedidoService } from '../../services/detalle-pedido.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LoginApi } from '../../services/login-api';

@Component({
  selector: 'app-pedido-detalle',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './pedido-detalle.html',
  styleUrl: './pedido-detalle.css',
})
export class PedidoDetalle implements OnInit{

  pedidoId!: number;
  detalles: PedidoDetalleTablaDto[] = [];
  cargando: boolean = true;
  
  constructor(
    private route: ActivatedRoute,
    private detalleService: DetallePedidoService,
    private cdr: ChangeDetectorRef,
    public loginApi: LoginApi
  ) {}

  ngOnInit(): void {
    this.pedidoId = Number(this.route.snapshot.paramMap.get('id'));
    this.cargarComponenteDetalle();
  }

  cargarComponenteDetalle(): void {
    this.detalleService.getDetallesByPedido(this.pedidoId).subscribe({
      next: (data) => {
        // Filtramos en el front para mostrar solo los activos (estado: true)
        // en caso de que el backend no los filtre por defecto
        this.detalles = data.filter((d: any) => d.estado !== false);
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.cargando = false;
      }
    });
  }

  cambiarCantidad(productoId: number, nuevaCantidad: number): void {
    if (nuevaCantidad < 1) {
      alert('La cantidad mínima es 1');
      return;
    }

    this.detalleService.updateCantidad(this.pedidoId, productoId, nuevaCantidad).subscribe({
      next: () => {
        alert('Cantidad modificada con éxito');
        this.cargarComponenteDetalle(); // Recargamos para refrescar subtotales
      },
      error: (err) => alert(err.error.message)
    });
  }

  removerItem(productoId: number): void {
    if (confirm('¿Seguro que querés quitar este producto del pedido?')) {
      this.detalleService.deleteItem(this.pedidoId, productoId).subscribe({
        next: () => {
          alert('Producto removido del pedido');
          this.cargarComponenteDetalle(); // Volvemos a sincronizar con la BD
        },
        error: (err) => alert(err.error.message)
      });
    }
  }

  calcularSubtotal(item: PedidoDetalleTablaDto): number {
    return (Number(item.producto?.precioLocal) || 0) * item.cantidad;
  }

  calcularTotalFinal(): number {
    return this.detalles.reduce((sum, item) => sum + this.calcularSubtotal(item), 0);
  }
}
