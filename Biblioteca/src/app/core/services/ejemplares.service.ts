
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface EjemplarFila {
  codinv: number;
  disponible: number;
  estado: number;
}

export interface RespuestaEjemplar {
  mensaje: string;
}

@Injectable({
  providedIn: 'root'
})
export class EjemplaresService {

  private readonly http = inject(HttpClient);
  private readonly urlApi = `${environment.apiUrl}/ejemplares`;

  getEjemplares(codt: number, estado: number): Observable<EjemplarFila[]> {
    return this.http.get<EjemplarFila[]>(`${this.urlApi}/texto/${codt}?estado=${estado}`);
  }

  crear(codt: number, codinv: number, login: string): Observable<RespuestaEjemplar> {
    return this.http.post<RespuestaEjemplar>(this.urlApi, { codt, codinv, login });
  }

  modificar(codinv: number, nuevo: number): Observable<RespuestaEjemplar> {
    return this.http.put<RespuestaEjemplar>(`${this.urlApi}/${codinv}`, { nuevo });
  }

  darDeBaja(codinv: number, login: string): Observable<RespuestaEjemplar> {
    const params = new HttpParams().set('login', login);
    return this.http.delete<RespuestaEjemplar>(`${this.urlApi}/${codinv}`, { params });
  }

  habilitar(codinv: number): Observable<RespuestaEjemplar> {
    return this.http.put<RespuestaEjemplar>(`${this.urlApi}/${codinv}/habilitar`, {});
  }
}
