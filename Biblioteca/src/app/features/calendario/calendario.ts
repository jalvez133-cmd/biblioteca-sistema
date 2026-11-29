import { Component } from '@angular/core';

@Component({
  selector: 'app-calendario',
  standalone: true,
  templateUrl: './calendario.html',
  styleUrl: './calendario.css'
})
export class CalendarioComponent {
  private readonly hoy = new Date();
  mesVisible = new Date(this.hoy.getFullYear(), this.hoy.getMonth(), 1);
  fechaSeleccionada = new Date(this.hoy.getFullYear(), this.hoy.getMonth(), this.hoy.getDate());

  readonly diasSemana = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  get tituloMes(): string {
    return new Intl.DateTimeFormat('es-BO', { month: 'long', year: 'numeric' }).format(this.mesVisible);
  }

  get diasDelCalendario(): Date[] {
    const primerDia = new Date(this.mesVisible.getFullYear(), this.mesVisible.getMonth(), 1);
    const desplazamiento = (primerDia.getDay() + 6) % 7;
    const inicio = new Date(primerDia.getFullYear(), primerDia.getMonth(), 1 - desplazamiento);
    return Array.from({ length: 42 }, (_, indice) =>
      new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + indice)
    );
  }

  get fechaSeleccionadaTexto(): string {
    return new Intl.DateTimeFormat('es-BO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(this.fechaSeleccionada);
  }

  cambiarMes(cantidad: number): void {
    this.mesVisible = new Date(this.mesVisible.getFullYear(), this.mesVisible.getMonth() + cantidad, 1);
  }

  irAHoy(): void {
    this.mesVisible = new Date(this.hoy.getFullYear(), this.hoy.getMonth(), 1);
    this.fechaSeleccionada = new Date(this.hoy.getFullYear(), this.hoy.getMonth(), this.hoy.getDate());
  }

  seleccionarDia(dia: Date): void {
    this.fechaSeleccionada = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate());
    if (dia.getMonth() !== this.mesVisible.getMonth()) {
      this.mesVisible = new Date(dia.getFullYear(), dia.getMonth(), 1);
    }
  }

  esMesVisible(dia: Date): boolean {
    return dia.getMonth() === this.mesVisible.getMonth();
  }

  esHoy(dia: Date): boolean {
    return dia.getFullYear() === this.hoy.getFullYear()
      && dia.getMonth() === this.hoy.getMonth()
      && dia.getDate() === this.hoy.getDate();
  }

  esSeleccionado(dia: Date): boolean {
    return dia.getFullYear() === this.fechaSeleccionada.getFullYear()
      && dia.getMonth() === this.fechaSeleccionada.getMonth()
      && dia.getDate() === this.fechaSeleccionada.getDate();
  }
}