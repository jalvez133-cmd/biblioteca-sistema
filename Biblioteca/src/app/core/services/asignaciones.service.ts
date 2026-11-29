
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ItemAsignable {
  id: number;
  nombre: string;
  asignado: boolean;
}

export interface UsuarioLista {
  login: string;
  nombre: string;
}

@Injectable({
  providedIn: 'root'
})
export class AsignacionesService {

  private readonly http = inject(HttpClient);
  private readonly urlApi = `${environment.apiUrl}/asignaciones`;

  getProcesosDeMenu(codm: number, filtro: string, modo: string): Observable<ItemAsignable[]> {
    return this.http.get<ItemAsignable[]>(`${this.urlApi}/menus/${codm}/procesos?filtro=${filtro}&modo=${modo}`);
  }

  asignarProceso(codm: number, codp: number): Observable<void> {
    return this.http.post<void>(`${this.urlApi}/menus/${codm}/procesos/${codp}`, {});
  }

  quitarProceso(codm: number, codp: number): Observable<void> {
    return this.http.delete<void>(`${this.urlApi}/menus/${codm}/procesos/${codp}`);
  }

  getMenusDeRol(codr: number, filtro: string, modo: string): Observable<ItemAsignable[]> {
    return this.http.get<ItemAsignable[]>(`${this.urlApi}/roles/${codr}/menus?filtro=${filtro}&modo=${modo}`);
  }

  asignarMenu(codr: number, codm: number): Observable<void> {
    return this.http.post<void>(`${this.urlApi}/roles/${codr}/menus/${codm}`, {});
  }

  quitarMenu(codr: number, codm: number): Observable<void> {
    return this.http.delete<void>(`${this.urlApi}/roles/${codr}/menus/${codm}`);
  }

  getUsuarios(filtro: string): Observable<UsuarioLista[]> {
    return this.http.get<UsuarioLista[]>(`${this.urlApi}/usuarios?filtro=${filtro}`);
  }

  getRolesDeUsuario(login: string, filtro: string, modo: string): Observable<ItemAsignable[]> {
    return this.http.get<ItemAsignable[]>(`${this.urlApi}/usuarios/${login}/roles?filtro=${filtro}&modo=${modo}`);
  }

  asignarRol(login: string, codr: number): Observable<void> {
    return this.http.post<void>(`${this.urlApi}/usuarios/${login}/roles/${codr}`, {});
  }

  quitarRol(login: string, codr: number): Observable<void> {
    return this.http.delete<void>(`${this.urlApi}/usuarios/${login}/roles/${codr}`);
  }
}
