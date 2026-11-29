import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonItem, IonInput, IonButton, IonFooter, IonLabel
} from '@ionic/angular';
import { Conexion } from '../servicios/conexion';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonItem, IonInput, IonButton, IonFooter, IonLabel
  ],
})
export class HomePage {
  usuario: string = '';
  clave: string = '';
  token = signal('');

  constructor(private apiService: Conexion, private router: Router) {}

  ejecutar() {
    console.log("Click:", this.usuario, this.clave);
    this.apiService.getUsuarios(this.usuario, this.clave).subscribe({
      next: (data: any) => {
        console.log("BIENVENIDOS....");
      this.token.set(data.otherParams?.token ?? '');
        console.log("Token obtenido:", this.token);
        localStorage.setItem('currentUser', JSON.stringify(data));
      },
      error: (error: any) => {
        if (error.status === 401) {
          console.log("ERROR, USUARIO O CLAVE INCORRECTOS");
        } else {
          console.log(error);
        }
      },
      complete: () => console.log('all data gets'),
    });
  }

  irMovilidades() {
    this.router.navigate(['/movilidades']);
  }
}