export class Empleado {
    id?: number = 0;
    name?: string = '';
    lastname?: string = '';
    email?: string = '';
    password?: string = '';
    rol?: 'ADMIN' | 'SUPERVISOR' | 'EMPLEADO' = 'EMPLEADO';
    estado?: boolean = true;

    constructor(init?: Partial<Empleado>) {
        Object.assign(this, init);
    }
}
