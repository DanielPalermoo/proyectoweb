export interface PedidoProductoInputDto {
  productoId: number;
  cantidad: number;
}

export interface PedidoCreateDto {
  empleadoId: number;
  distribuidorId: number;
  productos: PedidoProductoInputDto[];
}

export interface PedidoDetalleTablaDto {
  id: number;
  pedidoId: number;
  productoId: number;
  cantidad: number;
  producto: {
    id: number;
    nombre: string;
    precioLocal: number;
  };
}

export interface PedidoTablaDto {
  id: number;
  empleadoId: number;
  distribuidorId: number;
  fechaEstimadaLlegada?: string;
  createdAt: string;
  updatedAt: string;
  empleado: {
    id: number;
    name: string;
  };
  distribuidor: {
    id: number;
    nombre: string;
  };
  detalles: PedidoDetalleTablaDto[]; // Los renglones del pedido
}
