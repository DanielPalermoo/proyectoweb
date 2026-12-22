import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common'; // Import CommonModule for *ngIf
import { FormsModule } from '@angular/forms'; // Import FormsModule for [(ngModel)]
import { Empleado } from '../../models/empleado';
import { ActivatedRoute, Router } from '@angular/router';
import { LoginApi } from '../../services/login-api';;
import { EmpleadoService } from '../../services/empleado-service';
import { environment } from '../../../environments/environment';

declare const google: any;

@Component({
  selector: 'app-login-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './login-form.html',
  styleUrl: './login-form.css',
})
export class LoginForm implements OnInit {

  clientId = environment.googleClientId;
  empleado: Empleado = new Empleado();
  returnUrl!: string;
  mensajeLogin: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private loginApi: LoginApi,
    private cd: ChangeDetectorRef,
    private ngZone: NgZone,
    private empleadoService: EmpleadoService
  ) { }

  ngOnInit(): void {
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
    this.loadGoogleScript();
    (window as any).handleCredentialResponse = this.handleCredentialResponse.bind(this);
  }
  handleCredentialResponse(response: any): void {
    this.ngZone.run(() => {
      const decodedToken = this.decodeJwtResponse(response.credential);

      this.loginApi.loginGoogleJwt(decodedToken.email).subscribe({
        next: (user) => {
          if (user.status == 1) {
            this.loginApi.guardarSesion(user);
            this.router.navigateByUrl(this.returnUrl);
          } else {
            this.mensajeLogin = 'Acceso denegado: este correo de Google no figura como empleado.';
            this.cd.detectChanges();
          }
        },
        error: (err) => {
          console.error(err);
          this.mensajeLogin = 'Error al iniciar sesión con Google.';
          this.cd.detectChanges();
        }
      });
    });
  }

  loginEmpleado(): void {
    const sanitizedEmail = this.sanitizeInput(this.empleado.email!);
    const sanitizedPassword = this.sanitizeInput(this.empleado.password!);

    this.loginApi.login(sanitizedEmail, sanitizedPassword).subscribe(
      (result) => {
        const user = result;
        if (user.status == 1) {
          sessionStorage.setItem("username", user.username);
          sessionStorage.setItem("id", user.id);
          sessionStorage.setItem("rol", user.rol);
          sessionStorage.setItem("token", user.token);
          sessionStorage.setItem("email", user.email);
          this.loginApi.guardarSesion(user);
          this.router.navigateByUrl(this.returnUrl);
        } else {
          this.mensajeLogin = "Credenciales incorrectas";
          this.cd.detectChanges();
        }
      },
      error => {
        this.mensajeLogin = "Error de conexión. Por favor, intente de nuevo.";
        this.cd.detectChanges();
        console.log("Error en la conexión: ", error);
      }
    );
  }
  private loadGoogleScript(): void {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }

  private sanitizeInput(str: string): string {
    if (!str) return '';
    const map: { [key: string]: string } = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return str.replace(/[&<>"']/g, (m) => map[m]);
  }

  private decodeJwtResponse(token: string): any {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');

    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );

    return JSON.parse(jsonPayload);
  }
  cerrarModal(): void {
    this.empleado = new Empleado();
    this.mensajeLogin = '';
  }
}
