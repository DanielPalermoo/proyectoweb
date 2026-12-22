import { Component, OnInit, computed, inject, model, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductoService } from '../../services/producto.service';
import { ProductoTablaDto } from '../../models/producto';

@Component({
  selector: 'app-producto-selector',
  imports: [FormsModule],
  templateUrl: './producto-selector.html',
})
export class ProductoSelector implements OnInit {

  /** Id del producto seleccionado (binding de dos vías). null si no hay selección. */
  productoId = model<number | null>(null);

  private productoService = inject(ProductoService);

  productos = signal<ProductoTablaDto[]>([]);
  filtro = signal('');

  seleccionado = computed(
    () => this.productos().find(p => p.id === this.productoId()) ?? null
  );

  productosFiltrados = computed(() => {
    const texto = this.filtro().toLowerCase().trim();
    if (!texto) return [];
    return this.productos()
      .filter(p =>
        p.nombre?.toLowerCase().includes(texto) ||
        p.codigoBarra?.toLowerCase().includes(texto)
      )
      .slice(0, 8);
  });

  ngOnInit(): void {
    this.productoService.getProductos().subscribe(data => this.productos.set(data));
  }

  seleccionar(producto: ProductoTablaDto): void {
    this.productoId.set(producto.id);
    this.filtro.set('');
  }

  limpiar(): void {
    this.productoId.set(null);
    this.filtro.set('');
  }
}
