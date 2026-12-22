import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HistorialLogin } from '../models/sesion';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class SesionService {

  private apiUrl = `${environment.apiUrl}/empleados/historial-login`;

  constructor(private http: HttpClient) { }

  getHistorialLogins(): Observable<HistorialLogin[]> {
    return this.http.get<HistorialLogin[]>(this.apiUrl);
  }
}
