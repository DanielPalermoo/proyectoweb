import { ChangeDetectorRef, Component } from '@angular/core';
import { EmpleadoService } from '../../../services/empleado-service';
import { Empleado } from '../../../models/empleado';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-listar',
  imports: [CommonModule],
  templateUrl: './listar.html',
  styleUrl: './listar.css',
})
export class Listar {
  empleados: Array<Empleado> = [];
  empleadoPendienteEliminar: Empleado | null = null;
  showDeleteConfirmModal = false;
  showMessageModal = false;
  messageModalTitle = '';
  messageModalText = '';

  constructor(
    private empleadoService: EmpleadoService,
    private cd: ChangeDetectorRef,
    private router: Router
  ) {
    this.getEmpleados();
  }

  getEmpleados() {
    this.empleadoService.getEmpleados().subscribe(
      (response) => {
        this.empleados = response.filter((empleado: Empleado) => empleado.estado !== false);
        this.cd.detectChanges();
      },
      (error) => {
        console.log(error);
      }
    );
  }


  eliminarEmpleado(empleado: Empleado) {
    if (!empleado.id) return;

    this.empleadoPendienteEliminar = empleado;
    this.showDeleteConfirmModal = true;
  }

  confirmarEliminacion() {
    if (!this.empleadoPendienteEliminar?.id) {
      return;
    }

    this.empleadoService.deleteEmpleado(this.empleadoPendienteEliminar.id).subscribe(
      () => {
        this.empleados = this.empleados.filter(
          (item) => item.id !== this.empleadoPendienteEliminar?.id
        );
        this.showDeleteConfirmModal = false;
        this.empleadoPendienteEliminar = null;
        this.messageModalTitle = 'Empleado eliminado';
        this.messageModalText = 'El empleado fue desactivado correctamente.';
        this.showMessageModal = true;
        this.cd.detectChanges();
      },
      (error) => {
        console.log('Error al eliminar empleado:', error);
        this.showDeleteConfirmModal = false;
        this.empleadoPendienteEliminar = null;
        this.messageModalTitle = 'Error al eliminar';
        this.messageModalText = 'No se pudo desactivar el empleado. Intente de nuevo.';
        this.showMessageModal = true;
        this.cd.detectChanges();
      }
    );
  }

  cerrarModalConfirmacion() {
    this.showDeleteConfirmModal = false;
    this.empleadoPendienteEliminar = null;
  }

  cerrarModalMensaje() {
    this.showMessageModal = false;
  }

  editarEmpleado(empleado: Empleado) {
    this.router.navigate(['/editar-empleado', empleado.id]);
  }
}
