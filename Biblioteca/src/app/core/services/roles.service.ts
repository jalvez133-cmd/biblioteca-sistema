
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Rol {
  codr?: number;
  nombre: string;
  estado: number;
}

@Injectable({
  providedIn: 'root'
})
export class RolesService {

  private readonly http = inject(HttpClient);
  private readonly urlApi = `${environment.apiUrl}/roles`;

  getRoles(filtro: string, estado: number): Observable<Rol[]> {
    return this.http.get<Rol[]>(`${this.urlApi}/buscar?filtro=${filtro}&estado=${estado}`);
  }

  crearRol(rol: Rol): Observable<Rol> {
    return this.http.post<Rol>(this.urlApi, rol);
  }

  modificarRol(rol: Rol): Observable<Rol> {
    return this.http.put<Rol>(`${this.urlApi}/${rol.codr}`, rol);
  }

  darDeBajaRol(codr: number): Observable<void> {
    return this.http.delete<void>(`${this.urlApi}/${codr}`);
  }

  habilitarRol(codr: number): Observable<void> {
    return this.http.put<void>(`${this.urlApi}/${codr}/habilitar`, {});
  }
}
