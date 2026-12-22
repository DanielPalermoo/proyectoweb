import { ProductoTablaDto } from './producto';

export interface Bodega {
    id: number;
    pasillo: string;
    estanteria: string;
    nivel: number;
    posicion: number;
    estado: boolean;
    productoId: number;
    producto?: ProductoTablaDto;   // anidado en GET
}

export interface BodegaCreateDto {
    pasillo: string;
    estanteria: string;
    nivel: number;
    posicion: number;
    productoId: number;
}

export interface BodegaResponse {
    message: string;
    bodega: Bodega;
}
