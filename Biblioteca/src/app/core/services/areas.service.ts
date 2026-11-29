
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Area {
  coda?: number;
  nombre: string;
  estado: number;
  observacion?: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class AreasService {

  private readonly http = inject(HttpClient);
  private readonly urlApi = `${environment.apiUrl}/areas`;

  getAreas(filtro: string, estado: number): Observable<Area[]> {
    return this.http.get<Area[]>(`${this.urlApi}/buscar?filtro=${filtro}&estado=${estado}`);
  }

  crearArea(area: Area): Observable<Area> {
    return this.http.post<Area>(this.urlApi, area);
  }

  modificarArea(area: Area): Observable<Area> {
    return this.http.put<Area>(`${this.urlApi}/${area.coda}`, area);
  }

  darDeBajaArea(coda: number): Observable<void> {
    return this.http.delete<void>(`${this.urlApi}/${coda}`);
  }

  habilitarArea(coda: number): Observable<void> {
    return this.http.put<void>(`${this.urlApi}/${coda}/habilitar`, {});
  }
}
