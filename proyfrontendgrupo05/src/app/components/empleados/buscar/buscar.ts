import { ChangeDetectorRef, Component } from '@angular/core';
import { EmpleadoService } from '../../../services/empleado-service';
import { Empleado } from '../../../models/empleado';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-buscar',
  imports: [CommonModule, FormsModule],
  templateUrl: './buscar.html',
  styleUrl: './buscar.css',
})
export class Buscar {

  empleados: Array<any>;
  empleadosOriginales: Array<any> = [];
  terminoBusqueda: string = '';

  constructor(private empleadoService: EmpleadoService,
              private cd: ChangeDetectorRef
  ){
    this.empleados = new Array<Empleado>();
    this.getEmpleados();
  }


  getEmpleados(){
    this.empleadoService.getEmpleados().subscribe(
      (response) =>{
        const empleadosActivos = response.filter((empleado: Empleado) => empleado.estado !== false);
        this.empleados = empleadosActivos;
        this.empleadosOriginales = [...empleadosActivos];
        this.cd.detectChanges();
        console.log(this.empleados);
      }
      ,
      (error) => {
        console.log(error);
      }
    ); 
  }

  filtrarEmpleados() {
    if (!this.terminoBusqueda.trim()) {
      this.empleados = [...this.empleadosOriginales];
      return;
    }

    const termino = this.terminoBusqueda.toLowerCase();
    this.empleados = this.empleadosOriginales.filter(emp => 
      emp.name.toLowerCase().includes(termino) ||
      emp.lastname.toLowerCase().includes(termino) ||
      emp.email.toLowerCase().includes(termino) ||
      emp.rol.toLowerCase().includes(termino) ||
      emp.id?.toString().includes(termino)
    );
  }
}
