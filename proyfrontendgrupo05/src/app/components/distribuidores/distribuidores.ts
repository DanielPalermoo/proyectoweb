import { Component, OnInit,ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Distribuidor } from '../../models/distribuidor';
import { DistribuidorService } from '../../services/distribuidor.service';
import { PaisService } from '../../services/api-services';
import { LoginApi } from '../../services/login-api';

@Component({
  selector: 'app-distribuidores',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './distribuidores.html'
})
export class DistribuidoresComponent implements OnInit {

  distribuidores: Distribuidor[] = [];

  distribuidor: Distribuidor = {
    nombre: '',
    email: '',
    telefono: '',
    direccion: '',
    pais: '',
    moneda: ''
  };
  monedasDisponibles: string[] = [];

  editando = false;
  idEditando?: number;
  paises: any[] = [];
  mostrarModal = false;
  mensajeModal = '';

  constructor(private distribuidorService: DistribuidorService, private paisServices: PaisService,private cdr: ChangeDetectorRef,public loginApi: LoginApi) { }

  ngOnInit(): void {
    this.cargarDistribuidores();
    this.cargarPaises();
  }

  cargarDistribuidores(): void {
    this.distribuidorService.getDistribuidores().subscribe({
      next: data => {this.distribuidores = data;    this.cdr.detectChanges();},
      error: err => {console.error('Error al cargar distribuidores', err);    this.cdr.detectChanges();}
    });
  }
  cargarPaises(): void {
  const paisesPermitidos = [
    'Argentina',
    'Bolivia',
    'Brazil',
    'Chile',
    'Paraguay',
    'Uruguay'
  ];

  this.paisServices.getPaises().subscribe({
    next: data => {
      this.paises = data
        .filter((pais: any) =>
          paisesPermitidos.includes(pais.name) &&
          pais.currencies?.length
        )
        .map((pais: any) => ({
          nombre: pais.name === 'Brazil' ? 'Brasil' : pais.name,
          nombreApi: pais.name,
          moneda: pais.currencies[0].code
        }))
        .sort((a: any, b: any) => a.nombre.localeCompare(b.nombre));

      this.cdr.detectChanges();
    },
    error: err => {
      console.error('Error al cargar países', err);
      this.cdr.detectChanges();
    }
  });
}
  seleccionarPais(): void {
  const paisSeleccionado = this.paises.find(
    pais => pais.nombre === this.distribuidor.pais
  );

  if (paisSeleccionado) {
    this.monedasDisponibles = [
      paisSeleccionado.moneda,
      'USD'
    ];

    this.distribuidor.moneda = paisSeleccionado.moneda;
  } else {
    this.monedasDisponibles = [];
    this.distribuidor.moneda = '';
  }
}

  guardarDistribuidor(): void {
    const payload: Distribuidor = {
      ...this.distribuidor,
      nombre: this.sanitizeInput(this.distribuidor.nombre),
      email: this.sanitizeInput(this.distribuidor.email),
      telefono: this.sanitizeInput(this.distribuidor.telefono),
      direccion: this.sanitizeInput(this.distribuidor.direccion),
    };

    if (this.editando && this.idEditando) {
      this.distribuidorService.updateDistribuidor(this.idEditando, payload).subscribe({
        next: () => {
          this.mensajeModal = 'Distribuidor actualizado correctamente';
          this.mostrarModal = true;
          this.cargarDistribuidores();
          this.limpiarFormulario();

          this.cdr.detectChanges();
        },
        error: err => {console.error('Error al actualizar distribuidor', err);    this.cdr.detectChanges();}
      });this.cdr.detectChanges();
    } else {
      this.distribuidorService.createDistribuidor(payload).subscribe({
        next: () => {
          this.mensajeModal = 'Distribuidor creado correctamente';
          this.mostrarModal = true;
          this.cargarDistribuidores();
          this.limpiarFormulario();
          this.cdr.detectChanges();
        },
        error: err => {console.error('Error al crear distribuidor', err);    this.cdr.detectChanges();}
      });
    }
  }

  editarDistribuidor(distribuidor: Distribuidor): void {
    this.editando = true;
    this.idEditando = distribuidor.id;

    this.distribuidor = {
      nombre: distribuidor.nombre,
      email: distribuidor.email,
      telefono: distribuidor.telefono,
      direccion: distribuidor.direccion,
      pais: distribuidor.pais,
      moneda: distribuidor.moneda
    };this.cdr.detectChanges();
  }

  eliminarDistribuidor(id?: number): void {
    if (!id) return;

    this.distribuidorService.deleteDistribuidor(id).subscribe({
      next: () => {
        this.mensajeModal = 'Distribuidor eliminado correctamente';
        this.mostrarModal = true;
        this.cargarDistribuidores();
        this.cdr.detectChanges();},
      error: err => {console.error('Error al eliminar distribuidor', err);    this.cdr.detectChanges();}
    });
  }
  cerrarModal(): void {
    this.mostrarModal = false;
    this.cdr.detectChanges();
  }
  limpiarFormulario(): void {
    this.editando = false;
    this.idEditando = undefined;

    this.distribuidor = {
      nombre: '',
      email: '',
      telefono: '',
      direccion: '',
      pais: '',
      moneda: ''
    };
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
}