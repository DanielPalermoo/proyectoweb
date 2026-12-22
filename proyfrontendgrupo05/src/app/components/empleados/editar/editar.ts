import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { Empleado } from '../../../models/empleado';
import { EmpleadoService } from '../../../services/empleado-service';

@Component({
  selector: 'app-editar',
  imports: [CommonModule, FormsModule],
  templateUrl: './editar.html',
  styleUrl: './editar.css',
})
export class Editar {
  empleado: Empleado = new Empleado();
  id: number = 0;
  cargando = true;

  constructor(
    private activatedRoute: ActivatedRoute,
    private empleadoService: EmpleadoService,
    private router: Router,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.activatedRoute.params.subscribe((params) => {
      this.id = Number(params['id']);
      if (this.id) {
        this.cargarEmpleado(this.id);
      }
    });
  }

  cargarEmpleado(id: number) {
    this.empleadoService.getEmpleado(id).subscribe(
      (response) => {
        this.empleado = new Empleado(response);
        this.cargando = false;
        this.cd.detectChanges();
      },
      (error) => {
        console.error('Error al cargar empleado:', error);
        this.cargando = false;
        this.cd.detectChanges();
      }
    );
  }

  actualizarEmpleado(form: NgForm) {
    const payload = {
      ...this.empleado,
      name: this.sanitizeInput(this.empleado.name!),
      lastname: this.sanitizeInput(this.empleado.lastname!),
      email: this.sanitizeInput(this.empleado.email!),
      password: this.sanitizeInput(this.empleado.password!),
    };

    this.empleadoService.updateEmpleado(this.id, payload).subscribe(
      () => {
        form.resetForm();
        this.empleado = new Empleado();
        this.router.navigate(['/mostrar-empleados']);
      },
      (error) => {
        console.error('Error al actualizar empleado:', error);
        alert('No se pudo actualizar el empleado.');
      }
    );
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
}
