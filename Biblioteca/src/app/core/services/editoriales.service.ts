
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Editorial {
  code?: number;
  nombre: string;
  estado: number;
}

@Injectable({
  providedIn: 'root'
})
export class EditorialesService {

  private readonly http = inject(HttpClient);
  private readonly urlApi = `${environment.apiUrl}/editoriales`;

  getEditoriales(filtro: string, estado: number): Observable<Editorial[]> {
    return this.http.get<Editorial[]>(`${this.urlApi}/buscar?filtro=${filtro}&estado=${estado}`);
  }

  crearEditorial(editorial: Editorial): Observable<Editorial> {
    return this.http.post<Editorial>(this.urlApi, editorial);
  }

  modificarEditorial(editorial: Editorial): Observable<Editorial> {
    return this.http.put<Editorial>(`${this.urlApi}/${editorial.code}`, editorial);
  }

  darDeBajaEditorial(code: number): Observable<void> {
    return this.http.delete<void>(`${this.urlApi}/${code}`);
  }

  habilitarEditorial(code: number): Observable<void> {
    return this.http.put<void>(`${this.urlApi}/${code}/habilitar`, {});
  }
}
