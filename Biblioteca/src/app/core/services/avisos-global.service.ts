import { Injectable, signal } from '@angular/core';

export interface AvisoGlobal {
  tipo: 'exito' | 'error';
  mensaje: string;
}

@Injectable({ providedIn: 'root' })
export class AvisosGlobalService {
  readonly aviso = signal<AvisoGlobal | null>(null);

  mostrarExito(mensaje: string): void {
    this.aviso.set({ tipo: 'exito', mensaje });
  }

  mostrarError(mensaje: string): void {
    this.aviso.set({ tipo: 'error', mensaje });
  }

  cerrar(): void {
    this.aviso.set(null);
  }
}
