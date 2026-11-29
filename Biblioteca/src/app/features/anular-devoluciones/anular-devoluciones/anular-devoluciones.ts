import { filasPorPagina } from '../../../core/utils/filas-por-pagina';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  DetalleDevolucion,
  DevolucionFila,
  DevolucionesService
} from '../../../core/services/devoluciones.service';

@Component({
  selector: 'app-anular-devoluciones',
  imports: [FormsModule],
  templateUrl: './anular-devoluciones.html',
  styleUrl: './anular-devoluciones.css'
})
export class AnularDevolucionesComponent implements OnInit {

  
  devoluciones: DevolucionFila[] = [];
  fechaInicio = '';
  fechaFin = '';
  filtroEstudiante = '';
  estado = 1;                 
  paginaActual = 1;
  get porPagina(): number { return filasPorPagina(15); }

  devolucionSeleccionada: DevolucionFila | null = null;
  detalle: DetalleDevolucion[] = [];

  
  mostrarConfirmar = false;
  mensajeConfirmar = '';
  devolucionAAnular: DevolucionFila | null = null;
  aviso = '';

  private readonly devolucionesService = inject(DevolucionesService);

  ngOnInit() {
    this.cargar();
  }

  fechaCorta(fecha: string | null): string {
    if (!fecha) {
      return '—';
    }
    const [anio, mes, dia] = fecha.split('-');
    return `${dia}/${mes}/${anio}`;
  }

  
  cargar() {
    this.devolucionesService
      .buscarDevoluciones(this.fechaInicio, this.fechaFin, this.filtroEstudiante, this.estado)
      .subscribe({
        next: datos => {
          this.devoluciones = datos;
          this.paginaActual = 1;
          const sigue = datos.find(d => d.codd === this.devolucionSeleccionada?.codd);
          if (sigue) {
            this.devolucionSeleccionada = sigue;
            this.cargarDetalle();
          } else {
            this.devolucionSeleccionada = null;
            this.detalle = [];
          }
        },
        error: err => this.aviso = (err?.error?.message ?? err?.error?.mensaje) ?? 'No se pudieron cargar las devoluciones.'
      });
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.devoluciones.length / this.porPagina));
  }

  get paginas(): number[] {
    return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
  }

  get devolucionesPagina(): DevolucionFila[] {
    const inicio = (this.paginaActual - 1) * this.porPagina;
    return this.devoluciones.slice(inicio, inicio + this.porPagina);
  }

  irPagina(n: number) {
    if (n >= 1 && n <= this.totalPaginas) {
      this.paginaActual = n;
    }
  }

  
  seleccionar(devolucion: DevolucionFila) {
    this.devolucionSeleccionada = devolucion;
    this.cargarDetalle();
  }

  private cargarDetalle() {
    if (!this.devolucionSeleccionada) {
      this.detalle = [];
      return;
    }
    this.devolucionesService
      .detalleDevolucion(this.devolucionSeleccionada.codd)
      .subscribe(d => this.detalle = d);
  }

  
  pedirAnular(devolucion: DevolucionFila) {
    this.devolucionAAnular = devolucion;
    this.mensajeConfirmar =
      '¿Seguro de anular la devolución ' + devolucion.codd + '? '
      + 'Los ejemplares volverán a quedar como prestados.';
    this.mostrarConfirmar = true;
  }

  aceptar() {
    if (!this.devolucionAAnular) {
      return;
    }
    this.devolucionesService.anular(this.devolucionAAnular.codd).subscribe({
      next: () => {
        this.mostrarConfirmar = false;
        this.cargar();
      },
      error: err => {
        this.mostrarConfirmar = false;
        this.aviso = (err?.error?.message ?? err?.error?.mensaje) ?? 'No se pudo anular la devolución.';
      }
    });
  }

  cancelar() {
    this.mostrarConfirmar = false;
  }

  cerrarAviso() {
    this.aviso = '';
  }
}
