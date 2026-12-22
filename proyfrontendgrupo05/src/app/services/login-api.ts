import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class LoginApi {
  hostBase: string;
  constructor(private _http: HttpClient) {
    this.hostBase = `${environment.apiUrl}/empleados`;
  }

  public login(email: string, password: string): Observable<any>{
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    }
    let body = JSON.stringify({ email: email, password: password });
    return this._http.post(this.hostBase + '/login-jwt', body, httpOptions);
  }

  public logout(): Observable<any> {
    return this._http.post(this.hostBase + '/logout', {});
  }

  public clearSession(){
    sessionStorage.removeItem('username');
    sessionStorage.removeItem('id');
    sessionStorage.removeItem('rol');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('email');
  }

  public userLoggedIn(){
    var resultado = false;
    var usuario = sessionStorage.getItem('username');
    if(usuario != null)
      resultado = true;
    return resultado;
  }

  public userLogged(){
    var usuario = sessionStorage.getItem('username');
    return usuario;
  }

  public idLogged(){
    var id = sessionStorage.getItem('id');
    return id;
  }

  public rolLogged(){
    var perfil = sessionStorage.getItem('rol');
    return perfil;
  }

  public isAdmin(): boolean {
    return this.rolLogged() === 'ADMIN';
  }

  public isSupervisor(): boolean {
    return this.rolLogged() === 'SUPERVISOR';
  }

  public isEmpleado(): boolean {
    return this.rolLogged() === 'EMPLEADO';
  }

  public hasRole(roles: string[]): boolean {
    const userRole = this.rolLogged();
    return userRole ? roles.includes(userRole) : false;
  }

  public getToken(){
    return sessionStorage.getItem('token') as string;
    
  }

  public guardarSesion(user: any): void {
    sessionStorage.setItem("username", user.username ?? user.name);
    sessionStorage.setItem("id", String(user.id));
    sessionStorage.setItem("rol", user.rol);
    sessionStorage.setItem("email", user.email);
    sessionStorage.setItem("lastname", user.lastname);

    if (user.token) {
      sessionStorage.setItem("token", user.token);
    }
  }
  public loginGoogleJwt(email: string): Observable<any> {
  const httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  };

  const body = JSON.stringify({ email });

  return this._http.post(this.hostBase + '/login-google-jwt', body, httpOptions);
}
  
}
