
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

export interface UsuarioPersona {
  tiene: boolean;
  login: string;
}

export interface AsignarUsuario {
  codper: number;
  login: string;
  passwd: string;
}

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly urlApi = environment.apiUrl;

  private cabeceras(): HttpHeaders {
    return new HttpHeaders().set(
      'Authorization',  
      'Bearer ' + this.authService.getToken()
    );
  }

  getPersonasConUsuario(): Observable<number[]> {
    return this.http.get<number[]>(
      `${this.urlApi}/usuarios/personas-con-usuario`,
      { headers: this.cabeceras() }
    );
  }

  getUsuarioDePersona(codper: number): Observable<UsuarioPersona> {
    return this.http.get<UsuarioPersona>(
      `${this.urlApi}/usuarios/persona/${codper}`,
      { headers: this.cabeceras() }
    );
  }

  asignarUsuario(datos: AsignarUsuario): Observable<any> {
    return this.http.post<any>(
      `${this.urlApi}/usuarios/asignar`,
      datos,
      { headers: this.cabeceras() }
    );
  }

  cambiarPassword(codper: number, passwd: string): Observable<any> {
    return this.http.put<any>(
      `${this.urlApi}/usuarios/persona/${codper}/password`,
      { passwd },
      { headers: this.cabeceras() }
    );
  }
}
