import { Injectable } from '@angular/core';

import { HttpClient, HttpResponse } from '@angular/common/http';

import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  private apiUrl = `${environment.apiUrl}/dashboard`;

  constructor(
    private http: HttpClient
  ) { }

  getDashboard(): Observable<any> {

    return this.http.get(this.apiUrl);

  }

  getResumen(): Observable<any> {

    return this.http.get(
      `${this.apiUrl}/resumen`
    );

  }

  getProductosDistribuidor(): Observable<any> {

    return this.http.get(
      `${this.apiUrl}/productos-distribuidor`
    );

  }

  getEstadoStock(): Observable<any> {

    return this.http.get(
      `${this.apiUrl}/estado-stock`
    );

  }

  getEntradasMensuales(anio?: number): Observable<any> {

    return this.http.get(
      `${this.apiUrl}/entradas-mensuales`,
      {
        params: {
          anio: anio ? anio.toString() : ''
        }
      }
    );
  
  }

  getProductos(
    page: number = 1,
    limit: number = 10,
    search: string = '',
    stock: string = '',
    distribuidor: string = '',
    precioDesde: string = '',
    precioHasta: string = ''
  ) {
  
    const params: any = {
  
      page,
  
      limit,
  
      search
  
    };
  
    if (stock) {
  
      params.stock = stock;
  
    }
  
    if (distribuidor) {
  
      params.distribuidor = distribuidor;
  
    }

    if (precioDesde) {
      params.precioDesde = precioDesde;
    }
    
    if (precioHasta) {
      params.precioHasta = precioHasta;
    }
  
    return this.http.get(
  
      `${this.apiUrl}/productos`,
  
      {
  
        params
  
      }
  
    );
  
  }

  exportarExcel(params: any = {}): Observable<HttpResponse<Blob>> {

    return this.http.get(
      `${this.apiUrl}/export/excel`,
      {
        params,
        responseType: 'blob',
        observe: 'response' as 'response'
      }
    );

  }
  
  exportarPDF(body: any): Observable<HttpResponse<Blob>> {

    return this.http.post(
        `${this.apiUrl}/export/pdf`,
        body,
        {
            responseType: 'blob',
            observe: 'response'
        }
    );
  } 

}