import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuditoriaService } from '../../services/auditoria.service';
import { EmpleadoService } from '../../services/empleado-service';
import { Auditoria } from '../../models/auditoria';

@Component({
  selector: 'app-auditorias',
  imports: [CommonModule, FormsModule],
  templateUrl: './auditorias.html',
  styleUrl: './auditorias.css',
})
export class Auditorias implements OnInit {

  auditorias: Auditoria[] = [];
  empleados: any[] = [];
  empleadoSeleccionado?: number;
  cargando: boolean = true;

  constructor(
    private auditoriaService: AuditoriaService,
    private empleadoService: EmpleadoService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarEmpleados();
    this.obtenerAuditorias();
  }

  cargarEmpleados(): void {
    this.empleadoService.getEmpleados().subscribe({
      next: (data) => {
        this.empleados = data;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al traer los empleados:', err);
        this.cdr.detectChanges();
      }
    });
  }

  obtenerAuditorias(): void {
    this.cargando = true;
    this.auditoriaService.getAuditorias(this.empleadoSeleccionado).subscribe({
      next: (data) => {
        this.auditorias = data;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al traer las auditorías:', err);
        this.cargando = false;
        alert('No se pudo conectar con el servidor para traer las auditorías.');
        this.cdr.detectChanges();
      }
    });
  }

  filtrar(): void {
    this.obtenerAuditorias();
  }
}
