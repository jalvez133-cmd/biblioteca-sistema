
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

export interface Persona {
  codper: number;
  nombre: string;
  ap: string;
  am: string;
  genero: string;
  estado: number;
  tipoper: string;
  foto: string;
}

export interface PersonaNueva {
  cedula: string;
  nombre: string;
  ap: string;
  am: string | null;
  genero: string;
  tipoper: string;
  foto: string | null;
  telefonos: string[];
}

export interface PersonaDetalle {
  codper: number;
  cedula: string;
  nombre: string;
  ap: string;
  am: string | null;
  genero: string;
  tipoper: string;
  foto: string | null;
  telefonos: string[];
}
export interface ErrorResponse {
  statusCode: number;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class PersonasService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly urlApi = environment.apiUrl;

  private cabeceras(): HttpHeaders {
    return new HttpHeaders().set(
      'Authorization',
      'Bearer ' + this.authService.getToken()
    );
  }

  getPersonas(): Observable<Persona[]> {
    return this.http.get<Persona[]>(
      `${this.urlApi}/personas`,
      { headers: this.cabeceras() }
    );
  }

  getPersona(codper: number): Observable<PersonaDetalle> {
    return this.http.get<PersonaDetalle>(
      `${this.urlApi}/personas/${codper}/detalle`,
      { headers: this.cabeceras() }
    );
  }

  crearPersona(persona: PersonaNueva): Observable<any> {
    return this.http.post<any>(
      `${this.urlApi}/personas/nueva`,
      persona,
      { headers: this.cabeceras() }
    );
  }

  modificarPersona(codper: number, persona: PersonaNueva): Observable<any> {
    return this.http.put<any>(
      `${this.urlApi}/personas/${codper}`,
      persona,
      { headers: this.cabeceras() }
    );
  }

  cambiarEstado(codper: number, estado: number): Observable<any> {
    return this.http.put<any>(
      `${this.urlApi}/personas/${codper}/estado/${estado}`,
      {},
      { headers: this.cabeceras() }
    );
  }
}
