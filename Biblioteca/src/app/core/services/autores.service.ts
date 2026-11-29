
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Autor {
  coda?: number;
  nombre: string;
  ap?: string | null;
  am?: string | null;
  genero?: string | null;
  estado: number;
}

@Injectable({
  providedIn: 'root'
})
export class AutoresService {

  private readonly http = inject(HttpClient);
  private readonly urlApi = `${environment.apiUrl}/autores`;

  getAutores(filtro: string, estado: number): Observable<Autor[]> {
    const params = new HttpParams()
      .set('filtro', filtro)
      .set('estado', estado);

    return this.http.get<Autor[]>(`${this.urlApi}/buscar`, { params });
  }

  crearAutor(autor: Autor): Observable<Autor> {
    return this.http.post<Autor>(this.urlApi, autor);
  }

  modificarAutor(autor: Autor): Observable<Autor> {
    return this.http.put<Autor>(`${this.urlApi}/${autor.coda}`, autor);
  }

  darDeBajaAutor(coda: number): Observable<void> {
    return this.http.delete<void>(`${this.urlApi}/${coda}`);
  }

  habilitarAutor(coda: number): Observable<void> {
    return this.http.put<void>(`${this.urlApi}/${coda}/habilitar`, {});
  }
}
