import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PrestamoFila {
  codp: number;
  fecha: string;
  estudiante: string;
  fini: string;
  ffin: string;
  tipopres: number;     // 1 = domicilio, 2 = sala
  estado: number;       // 1 = activo, 0 = baja
}

export interface DetallePrestamo {
  codinv: number;
  titulo: string;
  estado: number;       // 1 = prestado, 0 = devuelto
}

export interface PrestamoCompleto extends PrestamoFila {
  ci: string;
  login: string;
  ejemplares: DetallePrestamo[];
}

@Injectable({
  providedIn: 'root'
})
export class PrestamosService {

  private readonly http = inject(HttpClient);
  private readonly urlApi = `${environment.apiUrl}/prestamos`;

  // ---- NUEVO: préstamos del usuario conectado (requiere el endpoint nuevo del backend) ----
porUsuario(login: string): Observable<PrestamoFila[]> {
  return this.buscar('', '', '', -1);
}

  // ---- Igual que en la web (solo cambia la URL base) ----
  buscar(inicio: string, fin: string, estudiante: string, estado: number): Observable<PrestamoFila[]> {
    const params = new HttpParams()
      .set('inicio', inicio)
      .set('fin', fin)
      .set('estudiante', estudiante)
      .set('estado', estado);
    return this.http.get<PrestamoFila[]>(`${this.urlApi}/buscar`, { params });
  }

  detalle(codp: number): Observable<PrestamoCompleto> {
    return this.http.get<PrestamoCompleto>(`${this.urlApi}/${codp}`);
  }
}
