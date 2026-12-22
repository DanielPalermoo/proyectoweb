import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PedidoDetalleTablaDto } from '../models/pedido';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class DetallePedidoService {

  private apiUrl = `${environment.apiUrl}/detalles-pedidos`;

  constructor(private http: HttpClient) { }

  getDetallesByPedido(pedidoId: number): Observable<PedidoDetalleTablaDto[]> {
    return this.http.get<PedidoDetalleTablaDto[]>(`${this.apiUrl}/pedido/${pedidoId}`);
  }

  updateCantidad(pedidoId: number, productoId: number, cantidad: number): Observable<any> {
    return this.http.put<any>(`${`${this.apiUrl}/pedido/${pedidoId}/producto/${productoId}`}`, { cantidad });
  }

  deleteItem(pedidoId: number, productoId: number): Observable<any> {
    return this.http.delete<any>(`${`${this.apiUrl}/pedido/${pedidoId}/producto/${productoId}`}`);
  }
}
