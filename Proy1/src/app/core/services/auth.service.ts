import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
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

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly http = inject(HttpClient);
  private readonly urlApi = environment.apiUrl;
  private readonly SESSION_KEY = 'currentUser';

  login(usuario: string, passwd: string): Observable<AuthResponse> {
    const body = {
      username: usuario,
      password: passwd
    };

    return this.http.post<AuthResponse>(`${this.urlApi}/auth/login`, body).pipe(
      tap((response) => {
        if (response && response.token) {
          this.setCurrentSession(response);
        }
      })
    );
  }

  setCurrentSession(data: AuthResponse): void {
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(data));
  }

  getCurrentSession(): AuthResponse | null {
    const data = localStorage.getItem(this.SESSION_KEY);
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
    return this.getCurrentSession()?.token ?? '';
  }

  hasValidToken(): boolean {
    return !!this.getToken();
  }

  // login del usuario conectado (el mismo que se guarda como "login" en el préstamo)
  loginUsuario(): string {
    return this.getCurrentSession()?.username ?? '';
  }

  nombreCompleto(): string {
    return this.getCurrentSession()?.nombreCompleto ?? '';
  }

  logout(): void {
    localStorage.removeItem(this.SESSION_KEY);
  }
}
