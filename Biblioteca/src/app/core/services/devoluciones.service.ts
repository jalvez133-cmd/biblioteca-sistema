
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PrestamoFila } from './prestamos.service';

export interface RespuestaDevolucion {
  mensaje: string;
  codd?: number;
}

export interface DevolucionFila {
  codd: number;
  fecha: string;
  estudiante: string;
  codp: number;
  estado: number;
}

export interface DetalleDevolucion {
  codinv: number;
  titulo: string;
}

@Injectable({
  providedIn: 'root'
})
export class DevolucionesService {

  private readonly http = inject(HttpClient);
  private readonly urlApi = `${environment.apiUrl}/devoluciones`;

  buscar(
    inicio: string,
    fin: string,
    estudiante: string,
    inventario: string,
    modo: string
  ): Observable<PrestamoFila[]> {

    const params = new HttpParams()
      .set('inicio', inicio)
      .set('fin', fin)
      .set('estudiante', estudiante)
      .set('inventario', inventario)
      .set('modo', modo);

    return this.http.get<PrestamoFila[]>(
      `${this.urlApi}/prestamos`,
      { params }
    );
  }

  crear(
    codp: number,
    login: string,
    ejemplares: number[]
  ): Observable<RespuestaDevolucion> {

    return this.http.post<RespuestaDevolucion>(
      this.urlApi,
      { codp, login, ejemplares }
    );
  }

  buscarDevoluciones(
    inicio: string,
    fin: string,
    estudiante: string,
    estado: number
  ): Observable<DevolucionFila[]> {

    const params = new HttpParams()
      .set('inicio', inicio)
      .set('fin', fin)
      .set('estudiante', estudiante)
      .set('estado', estado);

    return this.http.get<DevolucionFila[]>(
      `${this.urlApi}/buscar`,
      { params }
    );
  }

  detalleDevolucion(
    codd: number
  ): Observable<DetalleDevolucion[]> {

    return this.http.get<DetalleDevolucion[]>(
      `${this.urlApi}/${codd}/detalle`
    );
  }

  anular(
    codd: number
  ): Observable<RespuestaDevolucion> {

    return this.http.delete<RespuestaDevolucion>(
      `${this.urlApi}/${codd}`
    );
  }
}
