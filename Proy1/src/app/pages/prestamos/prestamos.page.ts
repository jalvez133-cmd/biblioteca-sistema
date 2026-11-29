import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton,
  IonRefresher, IonRefresherContent,
  IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
  IonList, IonItem, IonLabel, IonBadge, IonText
} from '@ionic/angular';
import type { RefresherCustomEvent } from '@ionic/angular';
import { AuthService } from '../../core/services/auth.service';
import { DetallePrestamo, PrestamoFila, PrestamosService } from '../../core/services/prestamos.service';

@Component({
  selector: 'app-prestamos',
  templateUrl: './prestamos.page.html',
  styleUrls: ['./prestamos.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton,
    IonRefresher, IonRefresherContent,
    IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent,
    IonList, IonItem, IonLabel, IonBadge, IonText
  ],
})
export class PrestamosPage implements OnInit {

  private readonly authService = inject(AuthService);
  private readonly prestamosService = inject(PrestamosService);
  private readonly router = inject(Router);

  prestamos = signal<PrestamoFila[]>([]);
  abierto = signal<number | null>(null);                       // codp del préstamo desplegado
  detalles = signal<Record<number, DetallePrestamo[]>>({});    // libros ya cargados por codp
  aviso = signal('');
  cargando = signal(false);

  nombre = this.authService.nombreCompleto();

  ngOnInit() {
    this.cargar();
  }

  // ================= Listado =================
  cargar(evento?: RefresherCustomEvent) {
    this.cargando.set(true);

    this.prestamosService.porUsuario(this.authService.loginUsuario()).subscribe({
      next: datos => {
        this.prestamos.set(datos);
        this.aviso.set('');
        this.cargando.set(false);
        evento?.detail.complete();
      },
      error: err => {
        this.cargando.set(false);
        evento?.detail.complete();

        if (err.status === 401 || err.status === 403) {
          this.salir();                       // token vencido o sin permiso
        } else if (err.status === 0) {
          this.aviso.set('No se pudo conectar con el servidor');
        } else {
          this.aviso.set(err?.error?.mensaje ?? 'No se pudieron cargar los préstamos.');
        }
      }
    });
  }

  // ================= Detalle (tap en el préstamo) =================
  abrirCerrar(p: PrestamoFila) {
    if (this.abierto() === p.codp) {
      this.abierto.set(null);
      return;
    }

    this.abierto.set(p.codp);

    if (this.detalles()[p.codp]) {
      return;                                 // ya estaba cargado
    }

    this.prestamosService.detalle(p.codp).subscribe({
      next: d => this.detalles.update(m => ({ ...m, [p.codp]: d.ejemplares })),
      error: () => this.aviso.set('No se pudo cargar el detalle del préstamo.')
    });
  }

  // ================= Utilidades (iguales que en la web) =================
  fechaCorta(fecha: string | null): string {
    if (!fecha) {
      return '—';
    }
    const [anio, mes, dia] = fecha.split('-');
    return `${dia}/${mes}/${anio}`;
  }

  tipoTexto(tipo: number): string {
    return tipo === 1 ? 'Domicilio' : 'Sala';
  }

  salir() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
