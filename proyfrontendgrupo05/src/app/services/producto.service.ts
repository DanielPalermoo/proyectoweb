import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {ProductoCreateDto,ProductoTablaDto,ProductoUpdateDto} from '../models/producto';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ProductoService {

  private apiUrl = `${environment.apiUrl}/productos`;

  constructor(private http: HttpClient) {}

  getProductos(): Observable<ProductoTablaDto[]> {
    return this.http.get<ProductoTablaDto[]>(this.apiUrl);
  }

  getProductoById(id: number): Observable<ProductoTablaDto> {
    return this.http.get<ProductoTablaDto>(`${this.apiUrl}/${id}`);
  }

  createProducto(producto: ProductoCreateDto): Observable<any> {
    return this.http.post(this.apiUrl, producto);
  }

  updateProducto(id: number, producto: ProductoUpdateDto): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, producto);
  }

  deleteProducto(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}