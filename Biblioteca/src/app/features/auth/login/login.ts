import { Component, EventEmitter, OnDestroy, OnInit, Output, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { PerfilService } from '../../../core/services/perfil.service';
import { mensajeDeError } from '../../../core/utils/mensaje-error';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent implements OnInit, OnDestroy {

  public authService = inject(AuthService);
  private readonly perfilService = inject(PerfilService);

  username: string = '';
  password: string = '';
  errorMessage: string = '';
  isSubmitting = false;

  protected nombreFoto = signal('');
  protected errorFoto = signal('');
  protected fotoPreview = signal('');
  private fotoPreviewUrl = ''; 
  protected archivoFoto: File | null = null;
  protected fotoSubiendo = false;

  @Output() close = new EventEmitter<void>();
  @Output() loginSuccess = new EventEmitter<void>();

  ngOnInit(): void {
    if (this.authService.isConnected()) {
      this.perfilService.cargarFoto();
    }
  }

  ngOnDestroy(): void {
    this.liberarFotoPreview();
  }

  onAccept(btnCerrar: HTMLButtonElement): void {
    this.username = this.username.trim();
    if (this.isSubmitting) return;

    if (!this.username || !this.password) {
      this.errorMessage = 'Ingrese usuario y contrase\u00f1a.';
      return;
    }

    this.isSubmitting = true;
    this.authService.getLogin(this.username, this.password).subscribe({
      next: (data) => {
        this.isSubmitting = false;
        if (data?.token) {
          this.authService.setCurrentSession(data);
          this.errorMessage = '';
          this.username = '';
          this.password = '';
          this.perfilService.cargarFoto();
          btnCerrar.click();
        } else {
          this.errorMessage = data?.message || 'Credenciales incorrectas.';
          this.password = '';
        }
      },
      error: (error) => {
        console.error('Error devuelto por el backend al iniciar sesi\u00f3n:', error);
        this.errorMessage = mensajeDeError(error, 'No se pudo iniciar sesi\u00f3n.');
        this.password = '';
        this.isSubmitting = false;
      }
    });
  }

  desconectar(): void {
  this.perfilService.fotoActual.set('');
  this.authService.logout();
}

  urlFotoUsuario(): string {
    return this.authService.isConnected() && this.perfilService.fotoActual()
      ? this.perfilService.urlFoto(this.perfilService.fotoActual())
      : 'circle.png';
  }

  elegirFoto(archivos: FileList | null, input?: HTMLInputElement): void {
    const archivo = archivos?.item(0);
    if (!archivo) {
      this.limpiarFoto();
      return;
    }

    const extension = archivo.name.split('.').pop()?.toLowerCase();
    if (!extension || !['jpg', 'jpeg', 'png', 'webp'].includes(extension)) {
      this.limpiarFoto();
      this.errorFoto.set('El archivo debe tener formato JPG, JPEG, PNG o WEBP.');
      if (input) input.value = '';
      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      this.limpiarFoto();
      this.errorFoto.set('La imagen no debe superar los 5 MB.');
      if (input) input.value = '';
      return;
    }

    this.liberarFotoPreview();
    this.archivoFoto = archivo;
    this.nombreFoto.set(archivo.name);
    this.fotoPreviewUrl = URL.createObjectURL(archivo);
    this.fotoPreview.set(this.fotoPreviewUrl);
    this.errorFoto.set('');
  }

  private liberarFotoPreview(): void {
    if (this.fotoPreviewUrl) URL.revokeObjectURL(this.fotoPreviewUrl);
    this.fotoPreviewUrl = '';
    this.fotoPreview.set('');
  }
  guardarFoto(btnCerrarFoto: HTMLButtonElement): void {
    if (!this.archivoFoto) {
      this.errorFoto.set('Seleccione una imagen con Browse.');
      return;
    }

    this.fotoSubiendo = true;
    this.perfilService.cambiarFoto(this.archivoFoto).subscribe({
      next: (respuesta) => {
        this.fotoSubiendo = false;
        this.perfilService.fotoActual.set(respuesta.foto);
        this.limpiarFoto();
        btnCerrarFoto.click();
      },
      error: (err) => {
        this.fotoSubiendo = false;
        console.error('Error al modificar la foto:', err);
        this.errorFoto.set(mensajeDeError(err, 'No se pudo modificar la foto.'));
      }
    });
  }

  limpiarFoto(): void {
    this.liberarFotoPreview();
    this.archivoFoto = null;
    this.nombreFoto.set('');
    this.errorFoto.set('');
  }

}


