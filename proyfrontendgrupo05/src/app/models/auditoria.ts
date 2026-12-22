export interface AuditoriaEmpleado {
  id: number;
  name: string;
  lastname: string;
  email: string;
  rol: string;
}

export interface Auditoria {
  id: number;
  empleadoId: number | null;
  accion: 'CREATE' | 'UPDATE' | 'DELETE';
  entidad: string;
  entidadId: number | null;
  descripcion: string | null;
  fecha: string;
  empleado: AuditoriaEmpleado | null;
}
