
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PerfilService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly urlApi = environment.apiUrl;

  readonly fotoActual = signal('');

  private headers(): HttpHeaders {
    return new HttpHeaders().set(
      'Authorization',
      'Bearer ' + this.authService.getToken()
    );
  }

  obtenerFoto(): Observable<{ foto: string }> {
    return this.http.get<{ foto: string }>(
      `${this.urlApi}/perfil`,
      { headers: this.headers() }
    );
  }

  cargarFoto(): void {
    this.obtenerFoto().subscribe({
      next: (respuesta) => this.fotoActual.set(respuesta.foto),
      error: (err) => console.error('Error al cargar la foto:', err)
    });
  }

  cambiarFoto(archivo: File): Observable<{ foto: string }> {
    const datos = new FormData();
    datos.append('foto', archivo);

    return this.http.put<{ foto: string }>(
      `${this.urlApi}/perfil/foto`,
      datos,
      { headers: this.headers() }
    );
  }

  urlFoto(nombre: string | null | undefined): string {
    return nombre ? `${this.urlApi}/fotos/${nombre}` : '';
  }

  cambiarFotoPersona(codper: number, archivo: File): Observable<{ foto: string }> {
    const datos = new FormData();
    datos.append('foto', archivo);

    return this.http.put<{ foto: string }>(
      `${this.urlApi}/personas/${codper}/foto`,
      datos,
      { headers: this.headers() }
    );
  }
}
