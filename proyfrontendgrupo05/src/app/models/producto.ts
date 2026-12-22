import { Distribuidor } from './distribuidor';

export interface ProductoCreateDto {
  codigoBarra: string;
  precioProveedor: number;
  stock: number;
  stockMinimo: number;
  distribuidorId: number;
}
export interface ProductoTablaDto {
  id: number;
  nombre: string;
  descripcion?: string;
  codigoBarra?: string;
  precioProveedor?: number;
  monedaProveedor?: string;
  precioLocal?: number;
  stock: number;
  stockMinimo: number;
  estado?: boolean;
  distribuidorId: number;
  distribuidor?: Distribuidor;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductoUpdateDto {
  precioProveedor?: number;
  stock?: number;
  stockMinimo?: number;
  distribuidorId?: number;
}