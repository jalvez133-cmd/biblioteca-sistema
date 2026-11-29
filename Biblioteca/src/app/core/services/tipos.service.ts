
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Tipo {
  codtipo?: number;
  nombre: string;
  estado: number;
  sw: number;
}

@Injectable({
  providedIn: 'root'
})
export class TiposService {

  private readonly http = inject(HttpClient);
  private readonly urlApi = `${environment.apiUrl}/tipos`;

  getTipos(filtro: string, estado: number): Observable<Tipo[]> {
    return this.http.get<Tipo[]>(`${this.urlApi}/buscar?filtro=${filtro}&estado=${estado}`);
  }

  crearTipo(tipo: Tipo): Observable<Tipo> {
    return this.http.post<Tipo>(this.urlApi, tipo);
  }

  modificarTipo(tipo: Tipo): Observable<Tipo> {
    return this.http.put<Tipo>(`${this.urlApi}/${tipo.codtipo}`, tipo);
  }

  darDeBajaTipo(codtipo: number): Observable<void> {
    return this.http.delete<void>(`${this.urlApi}/${codtipo}`);
  }

  habilitarTipo(codtipo: number): Observable<void> {
    return this.http.put<void>(`${this.urlApi}/${codtipo}/habilitar`, {});
  }
}
