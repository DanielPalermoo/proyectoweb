import { CommonModule } from '@angular/common';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { SesionService } from '../../services/sesion.service';
import { HistorialLogin } from '../../models/sesion';

@Component({
  selector: 'app-historial-login',
  imports: [CommonModule],
  templateUrl: './historial-login.html',
  styleUrl: './historial-login.css',
})
export class HistorialLoginComponent implements OnInit {

  historial: HistorialLogin[] = [];
  cargando: boolean = true;

  constructor(
    private sesionService: SesionService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.obtenerHistorial();
  }

  obtenerHistorial(): void {
    this.sesionService.getHistorialLogins().subscribe({
      next: (data) => {
        this.historial = data;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al traer el historial de logins:', err);
        this.cargando = false;
        alert('No se pudo conectar con el servidor para traer el historial de logins.');
        this.cdr.detectChanges();
      }
    });
  }
}
