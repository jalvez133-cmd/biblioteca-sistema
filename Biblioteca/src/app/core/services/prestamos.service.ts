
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
  tipopres: number;
  estado: number;
}

export interface DetallePrestamo {
  codinv: number;
  titulo: string;
  estado: number;
}

export interface PrestamoCompleto extends PrestamoFila {
  ci: string;
  login: string;
  ejemplares: DetallePrestamo[];
}

export interface Estudiante {
  ci: string;
  nombre: string;
}

export interface EjemplarLibre {
  codinv: number;
  titulo: string;
}

export interface NuevoPrestamo {
  fecha: string;
  fini: string;
  ffin: string;
  tipopres: number;
  ci: string;
  login: string;
  ejemplares: number[];
}

export interface RespuestaPrestamo {
  mensaje: string;
  codp?: number;
}

@Injectable({
  providedIn: 'root'
})
export class PrestamosService {

  private readonly http = inject(HttpClient);
  private readonly urlApi = `${environment.apiUrl}/prestamos`;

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

  getEstudiantes(): Observable<Estudiante[]> {
    return this.http.get<Estudiante[]>(`${this.urlApi}/estudiantes`);
  }

  getLibres(): Observable<EjemplarLibre[]> {
    return this.http.get<EjemplarLibre[]>(`${this.urlApi}/libres`);
  }

  crear(datos: NuevoPrestamo): Observable<RespuestaPrestamo> {
    return this.http.post<RespuestaPrestamo>(this.urlApi, datos);
  }

  eliminar(codp: number): Observable<RespuestaPrestamo> {
    return this.http.delete<RespuestaPrestamo>(`${this.urlApi}/${codp}`);
  }
}
