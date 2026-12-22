import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { EmpleadoService } from '../../../services/empleado-service';
import { Empleado } from '../../../models/empleado';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-registrar',
  imports: [FormsModule, CommonModule],
  templateUrl: './registrar.html',
  styleUrl: './registrar.css',
})
export class Registrar {
  empleado: Empleado;
  showMessageModal = false;
  messageModalTitle = '';
  messageModalText = '';
  
  constructor(
    private empleadoService: EmpleadoService,
  ){
    this.empleado = new Empleado()
  }

  registrarEmpleado(form: NgForm) {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    const empleadoParaCrear = {
      name: this.sanitizeInput(this.empleado.name),
      lastname: this.sanitizeInput(this.empleado.lastname),
      email: this.sanitizeInput(this.empleado.email),
      password: this.sanitizeInput(this.empleado.password),
      rol: this.empleado.rol,
      estado: this.empleado.estado ?? false
    };

    this.empleadoService.createEmpleado(empleadoParaCrear as Empleado).subscribe(
      (response) => {
        form.resetForm();
        this.empleado = new Empleado();
        this.messageModalTitle = 'Empleado registrado';
        this.messageModalText = 'El empleado ha sido registrado con éxito.';
        this.showMessageModal = true;
      },
      (error) => {
        this.messageModalTitle = 'Error al registrar empleado';
        this.messageModalText = 'No se pudo registrar el empleado. Por favor, intente de nuevo.';
        this.showMessageModal = true;
        console.error('Error al registrar empleado:', error);
      }
    );
  }

  private sanitizeInput(str: string | undefined): string {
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

  closeMessageModal() {
    this.showMessageModal = false;
  }
}
