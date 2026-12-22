import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PedidoCreateDto, PedidoTablaDto } from '../models/pedido';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class PedidoService {

  private apiUrl = `${environment.apiUrl}/pedidos`;

  constructor(private http: HttpClient) { }

  getPedidos(): Observable<PedidoTablaDto[]> {
    return this.http.get<PedidoTablaDto[]>(this.apiUrl);
  }

  createPedido(pedidoData: PedidoCreateDto): Observable<any> {
    return this.http.post<any>(this.apiUrl, pedidoData);
  }
}
