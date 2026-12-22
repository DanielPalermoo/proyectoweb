import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Auditoria } from '../models/auditoria';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuditoriaService {

  private apiUrl = `${environment.apiUrl}/empleados/auditorias`;

  constructor(private http: HttpClient) {}

  getAuditorias(empleadoId?: number): Observable<Auditoria[]> {
    let params = new HttpParams();
    if (empleadoId != null) {
      params = params.set('empleadoId', empleadoId);
    }
    return this.http.get<Auditoria[]>(this.apiUrl, { params });
  }
}
