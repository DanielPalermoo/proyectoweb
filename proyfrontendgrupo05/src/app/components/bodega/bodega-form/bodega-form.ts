import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BodegaService } from '../../../services/bodega.service';
import { BodegaCreateDto } from '../../../models/bodega';
import { ProductoSelector } from '../../producto-selector/producto-selector';

@Component({
  selector: 'app-bodega-form',
  imports: [CommonModule, FormsModule, ProductoSelector],
  templateUrl: './bodega-form.html',
  styleUrl: './bodega-form.css',
})
export class BodegaForm {

  pasillo: string = '';
  estanteria: string = '';
  nivel: number = 1;
  posicion: number = 1;
  productoId: number | null = null;

  constructor(
    private bodegaService: BodegaService,
    private cdr: ChangeDetectorRef
  ) { }

  guardarBodega(): void {
    if (!this.pasillo || !this.estanteria || !this.productoId || this.nivel < 1 || this.posicion < 1) {
      alert('Por favor, complete todos los campos y seleccione un producto.');
      return;
    }

    const payload: BodegaCreateDto = {
      pasillo: this.sanitizeInput(this.pasillo),
      estanteria: this.sanitizeInput(this.estanteria),
      nivel: Number(this.nivel),
      posicion: Number(this.posicion),
      productoId: this.productoId
    };

    this.bodegaService.createBodega(payload).subscribe({
      next: (res) => {
        alert(res.message);
        this.resetForm();
        this.cdr.detectChanges();
      },
      error: (err) => {
        alert('Error: ' + err.error.message);
      }
    });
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

  private resetForm(): void {
    this.pasillo = '';
    this.estanteria = '';
    this.nivel = 1;
    this.posicion = 1;
    this.productoId = null;
  }
}
