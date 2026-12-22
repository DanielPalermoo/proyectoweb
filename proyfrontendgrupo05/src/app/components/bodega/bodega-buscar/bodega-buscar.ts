import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BodegaService } from '../../../services/bodega.service';
import { Bodega } from '../../../models/bodega';
import { ProductoSelector } from '../../producto-selector/producto-selector';

@Component({
  selector: 'app-bodega-buscar',
  imports: [CommonModule, FormsModule, ProductoSelector],
  templateUrl: './bodega-buscar.html',
  styleUrl: './bodega-buscar.css',
})
export class BodegaBuscar {

  productoId: number | null = null;
  resultados = signal<Bodega[]>([]);
  busquedaRealizada = signal(false);

  constructor(private bodegaService: BodegaService) { }

  buscar(): void {
    if (!this.productoId) {
      alert('Seleccione un producto.');
      return;
    }

    this.bodegaService.getBodegas(this.productoId).subscribe({
      next: (data) => {
        this.resultados.set(data);
        this.busquedaRealizada.set(true);
      },
      error: (err) => {
        alert('Error: ' + err.error.message);
      }
    });
  }

  eliminarBodega(id: number): void {
    if (!confirm('¿Seguro que desea eliminar esta ubicación de bodega?')) return;

    this.bodegaService.deleteBodega(id).subscribe({
      next: (res) => {
        alert(res.message);
        this.buscar();
      },
      error: (err) => {
        alert('Error: ' + err.error.message);
      }
    });
  }
}
