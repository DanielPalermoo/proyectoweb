import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Distribuidor } from '../models/distribuidor';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DistribuidorService {

  private apiUrl = `${environment.apiUrl}/distribuidores`;

  constructor(private http: HttpClient) {}

  getDistribuidores(): Observable<Distribuidor[]> {
    return this.http.get<Distribuidor[]>(this.apiUrl);
  }

  getDistribuidorById(id: number): Observable<Distribuidor> {
    return this.http.get<Distribuidor>(`${this.apiUrl}/${id}`);
  }

  createDistribuidor(distribuidor: Distribuidor): Observable<any> {
    return this.http.post(this.apiUrl, distribuidor);
  }

  updateDistribuidor(id: number, distribuidor: Partial<Distribuidor>): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, distribuidor);
  }

  deleteDistribuidor(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}