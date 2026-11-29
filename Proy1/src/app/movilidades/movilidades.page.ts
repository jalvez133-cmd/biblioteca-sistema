import { Component, OnInit, signal } from '@angular/core';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons,
  IonBackButton, IonList, IonItem, IonLabel
} from '@ionic/angular';
import { Conexion } from '../servicios/conexion';

@Component({
  selector: 'app-movilidades',
  templateUrl: './movilidades.page.html',
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons,
    IonBackButton, IonList, IonItem, IonLabel
  ],
})
export class MovilidadesPage implements OnInit {
  movilidades = signal<any[]>([]);

  constructor(private apiService: Conexion) {}

  ngOnInit() {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const token = user.otherParams?.token;

    this.apiService.getMovilidades(token).subscribe({
      next: (data: any) => {
        console.log(data.data);
        this.movilidades.set(Array.isArray(data) ? data : data.data ?? []);
      },
      error: (err) => console.log(err),
    });
  }
}
