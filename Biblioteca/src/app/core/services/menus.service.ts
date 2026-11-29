
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface MenuDato {
  codm?: number;
  nombre: string;
  estado: number;
}

@Injectable({
  providedIn: 'root'
})
export class MenusService {

  private readonly http = inject(HttpClient);
  private readonly urlApi = `${environment.apiUrl}/menus`;

  getMenus(filtro: string, estado: number): Observable<MenuDato[]> {
    return this.http.get<MenuDato[]>(`${this.urlApi}/buscar?filtro=${filtro}&estado=${estado}`);
  }

  crearMenu(menu: MenuDato): Observable<MenuDato> {
    return this.http.post<MenuDato>(this.urlApi, menu);
  }

  modificarMenu(menu: MenuDato): Observable<MenuDato> {
    return this.http.put<MenuDato>(`${this.urlApi}/${menu.codm}`, menu);
  }

  darDeBajaMenu(codm: number): Observable<void> {
    return this.http.delete<void>(`${this.urlApi}/${codm}`);
  }

  habilitarMenu(codm: number): Observable<void> {
    return this.http.put<void>(`${this.urlApi}/${codm}/habilitar`, {});
  }
}
