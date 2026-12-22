import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Empleado } from '../models/empleado';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class EmpleadoService {
  urlHost:string = environment.apiUrl.replace('/api', ''); //cambiar la ip
  urlBase:string =  environment.apiUrl + '/empleados';
  
  constructor(private http: HttpClient) {}


  getEmpleados(): Observable<any> {
    let httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      
      })
    };
    return this.http.get(this.urlBase, httpOptions);

  }


  getEmpleado(id: number): Observable<any>{
   let httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      })
   };
    return this.http.get(this.urlBase + '/' + id, httpOptions);
  }


  createEmpleado(empleado: Empleado): Observable<any> {
    let httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      })
    };
    return this.http.post(this.urlBase, empleado, httpOptions);
  }

  updateEmpleado(id: number, empleado: Empleado): Observable<any> {
    let httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      })
    };
    return this.http.put(this.urlBase + '/' + id, empleado, httpOptions);
  }

  deleteEmpleado(id: number): Observable<any> {
    let httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      })
    };
    return this.http.put(this.urlBase + '/delete/' + id, {}, httpOptions);
  }



}
