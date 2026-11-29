
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AuthResponse {
  username: string;
  message: string;
  token: string;
  status: boolean;
  usuario: string;
  fecha: string;
  roles: string[];
  nombreCompleto: string;
}

export interface Menu {
  codm: number;
  nombre: string;
  procesos: Proceso[];
}

export interface Proceso {
  codp: number;
  nombre: string;
  enlace: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly urlApi = environment.apiUrl;
  private readonly SESSION_KEY = 'currentUser';
  private readonly ROLE_KEY = 'currentRole';

  public isAuthenticated = signal<boolean>(this.hasValidToken());
  public roles = signal<string[]>(this.getCurrentSession()?.roles ?? []);
  public rolActual = signal<string>('');
  public menus = signal<Menu[]>([]);

  constructor() {
    const session = this.getCurrentSession();

    if (session) {
      const roles = session.roles ?? [];

      if (roles.length > 0) {
        const rolGuardado = sessionStorage.getItem(this.ROLE_KEY);
        const rol = rolGuardado && roles.includes(rolGuardado) ? rolGuardado : roles[0];
        this.rolActual.set(rol);
        sessionStorage.setItem(this.ROLE_KEY, rol);
        this.cargarMenusPorRol(rol);
      } else {
        sessionStorage.removeItem(this.ROLE_KEY);
      }
    }
  }

  login(usuario: string, passwd: string): Observable<AuthResponse> {

    const body = {
      username: usuario,
      password: passwd
    };

    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      })
    };

    return this.http.post<AuthResponse>(
      `${this.urlApi}/auth/login`,
      body,
      httpOptions
    ).pipe(
      tap((response) => {

        console.log('Respuesta del backend:', response);

        if (response && response.token) {

          this.setCurrentSession(response);

          if (response.roles?.length > 0) {
            this.rolActual.set(response.roles[0]);
            sessionStorage.setItem(this.ROLE_KEY, response.roles[0]);
            this.cargarMenusPorRol(response.roles[0]);
          } else {
            this.rolActual.set('');
            sessionStorage.removeItem(this.ROLE_KEY);
            this.menus.set([]);
          }
        }
      })
    );
  }

  getLogin(usuario: string, passwd: string): Observable<AuthResponse> {
    return this.login(usuario, passwd);
  }

  getMenusPorUsuario(login: string): Observable<Menu[]> {

    const headers = new HttpHeaders({
      'Authorization': 'Bearer ' + this.getToken()
    });

    return this.http.get<Menu[]>(
      `${this.urlApi}/menus/usuario/${login}`,
      { headers }
    );
  }

  cargarMenusPorUsuario(login: string): void {

    this.getMenusPorUsuario(login).subscribe({
      next: (lista) => {
        console.log('Menús del usuario:', lista);
        this.menus.set(lista);
      },
      error: (err) => {
        console.error('Error al cargar menús del usuario:', err);
      }
    });
  }

  seleccionarRol(rol: string): void {

    if (rol && !this.roles().includes(rol)) {
      return;
    }

    this.rolActual.set(rol);

    if (rol) {
      sessionStorage.setItem(this.ROLE_KEY, rol);
      this.cargarMenusPorRol(rol);
    } else {
      sessionStorage.removeItem(this.ROLE_KEY);
      this.menus.set([]);
    }
  }

  getMenusPorRol(rol: string): Observable<Menu[]> {

    const headers = new HttpHeaders({
      'Authorization': 'Bearer ' + this.getToken()
    });

    return this.http.get<Menu[]>(
      `${this.urlApi}/menus/rol/${encodeURIComponent(rol)}`,
      { headers }
    );
  }

  cargarMenusPorRol(rol: string): void {

    this.getMenusPorRol(rol).subscribe({
      next: (lista) => {
        console.log('Menús del rol:', rol, lista);
        this.menus.set(lista);
        const rutaActual = this.router.url.split('?')[0];
        const rutasPermitidas = lista.flatMap(menu => menu.procesos.map(proceso => '/' + proceso.enlace));
        if (rutaActual !== '/' && rutaActual !== '/calendario' && !rutasPermitidas.includes(rutaActual)) {
          this.router.navigateByUrl('/');
        }
      },
      error: (err) => {
        console.error('Error al cargar menús del rol:', err);
        this.menus.set([]);
      }
    });
  }

  setCurrentSession(data: AuthResponse): void {

    sessionStorage.setItem(this.SESSION_KEY, JSON.stringify(data));

    this.isAuthenticated.set(true);
    this.roles.set(data.roles ?? []);
  }

  getCurrentSession(): AuthResponse | null {

    const data = sessionStorage.getItem(this.SESSION_KEY);

    if (!data) {
      return null;
    }

    try {
      return JSON.parse(data) as AuthResponse;
    } catch {
      this.logout();
      return null;
    }
  }

  getToken(): string {

    const session = this.getCurrentSession();

    return session?.token ?? '';
  }

  hasValidToken(): boolean {
    return !!this.getToken();
  }

  currentUser(): string {

    const session = this.getCurrentSession();

    if (!session) {
      return '';
    }

    return session.usuario || session.username;
  }

  isConnected(): boolean {
    return this.isAuthenticated();
  }

  nombreCompleto(): string {

    const session = this.getCurrentSession();

    return session?.nombreCompleto ?? '';
  }

  logout(): void {

    sessionStorage.removeItem(this.SESSION_KEY);
    sessionStorage.removeItem(this.ROLE_KEY);

    this.isAuthenticated.set(false);
    this.roles.set([]);
    this.rolActual.set('');
    this.menus.set([]);

    this.router.navigateByUrl('/');
  }
}


