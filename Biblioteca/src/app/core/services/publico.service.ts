
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface EjemplarDigital {
  codt: number;
  titulo: string;
  autores: string;
  editorial: string;
  fecha: string | null;
  area: string;
  tipo: string
  isbn: string | null
  edicion: number | null
  resumen: string | null
  disponibles: number
  documentoDigital: boolean
}

export interface OpcionPublica {
  id: number;
  nombre: string;
}

export interface CombosPublicos {
  areas: OpcionPublica[];
  editoriales: OpcionPublica[];
  tipos: OpcionPublica[];
}

@Injectable({
  providedIn: 'root'
})
export class PublicoService {

  private readonly http = inject(HttpClient);
  private readonly urlApi = `${environment.apiUrl}/publico`;

  getCombos(): Observable<CombosPublicos> {
    return this.http.get<CombosPublicos>(`${this.urlApi}/combos`);
  }

  buscar(titulo: string, autor: string, coda: number, code: number, codtipo: number): Observable<EjemplarDigital[]> {
    const params = new HttpParams()
      .set('titulo', titulo)
      .set('autor', autor)
      .set('coda', coda)
      .set('code', code)
      .set('codtipo', codtipo);

    return this.http.get<EjemplarDigital[]>(`${this.urlApi}/buscar`, { params });
  }

  detalle(codt: number): Observable<EjemplarDigital> {
    return this.http.get<EjemplarDigital>(`${this.urlApi}/texto/${codt}`);
  }

  archivo(codt: number): Observable<Blob> {
    return this.http.get(
      `${this.urlApi}/texto/${codt}/archivo`,
      { responseType: 'blob' }
    );
  }
}
