export interface HistorialLogin {
  id: number;
  fechaLogin: string;
  fechaLogout: string | null;
  empleadoId: number;
  empleado: {
    id: number;
    name: string;
    lastname: string;
    email: string;
    rol: string;
  };
}
