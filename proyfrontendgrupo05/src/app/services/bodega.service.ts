import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Bodega, BodegaCreateDto, BodegaResponse } from '../models/bodega';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class BodegaService {

  private apiUrl = `${environment.apiUrl}/bodegas`;

  constructor(private http: HttpClient) {}

  getBodegas(productoId?: number): Observable<Bodega[]> {
    let params = new HttpParams();
    if (productoId != null) {
      params = params.set('productoId', productoId);
    }
    return this.http.get<Bodega[]>(this.apiUrl, { params });
  }

  getBodegaById(id: number): Observable<Bodega> {
    return this.http.get<Bodega>(`${this.apiUrl}/${id}`);
  }

  createBodega(bodega: BodegaCreateDto): Observable<BodegaResponse> {
    return this.http.post<BodegaResponse>(this.apiUrl, bodega);
  }

  updateBodega(id: number, bodega: Partial<Bodega>): Observable<BodegaResponse> {
    return this.http.put<BodegaResponse>(`${this.apiUrl}/${id}`, bodega);
  }

  deleteBodega(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }
}
