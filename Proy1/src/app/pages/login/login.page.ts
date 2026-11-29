import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonItem, IonInput, IonButton, IonFooter, IonText
} from '@ionic/angular';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [
    FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonItem, IonInput, IonButton, IonFooter, IonText
  ],
})
export class LoginPage {

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  username = '';
  password = '';
  errorMessage = signal('');
  cargando = signal(false);

  ingresar() {
    if (!this.username || !this.password) {
      this.errorMessage.set('Ingrese usuario y contraseña');
      return;
    }

    this.cargando.set(true);

    this.authService.login(this.username, this.password).subscribe({
      next: (data) => {
        this.cargando.set(false);
        if (data && data.token) {
          console.log('Token obtenido:', data.token);
          this.errorMessage.set('');
          this.username = '';
          this.password = '';
          this.router.navigate(['/prestamos']);
        } else {
          this.errorMessage.set(data.message || 'Credenciales incorrectas');
        }
      },
      error: (error) => {
        this.cargando.set(false);
        if (error.status === 0) {
          this.errorMessage.set('No se pudo conectar con el servidor');
        } else {
          this.errorMessage.set('Credenciales incorrectas');
        }
        console.error('error detail:', error);
      }
    });
  }
}
