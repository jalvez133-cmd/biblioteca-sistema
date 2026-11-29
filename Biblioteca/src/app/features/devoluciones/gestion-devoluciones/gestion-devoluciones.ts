import { filasPorPagina } from '../../../core/utils/filas-por-pagina';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DetallePrestamo, PrestamoFila, PrestamosService } from '../../../core/services/prestamos.service';
import { DevolucionesService } from '../../../core/services/devoluciones.service';

@Component({
  selector: 'app-gestion-devoluciones',
  imports: [FormsModule],
  templateUrl: './gestion-devoluciones.html',
  styleUrl: './gestion-devoluciones.css'
})
export class GestionDevolucionesComponent implements OnInit {

  
  prestamos: PrestamoFila[] = [];
  fechaInicio = '';
  fechaFin = '';
  filtroEstudiante = '';
  filtroInventario = '';
  modo = 'prestados';          
  paginaActual = 1;
  get porPagina(): number { return filasPorPagina(15); }

  prestamoSeleccionado: PrestamoFila | null = null;
  detalle: DetallePrestamo[] = [];
  marcados: number[] = [];     

  
  mostrarConfirmar = false;
  mensajeConfirmar = '';
  aviso = '';

  private readonly prestamosService = inject(PrestamosService);
  private readonly devolucionesService = inject(DevolucionesService);

  ngOnInit() {
    this.cargar();
  }

  
  private loginActual(): string {
    return sessionStorage.getItem('login') ?? localStorage.getItem('login') ?? '';
  }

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

  
  cargar() {
    this.devolucionesService
      .buscar(this.fechaInicio, this.fechaFin, this.filtroEstudiante, this.filtroInventario, this.modo)
      .subscribe({
        next: datos => {
          this.prestamos = datos;
          this.paginaActual = 1;
          const sigue = datos.find(p => p.codp === this.prestamoSeleccionado?.codp);
          if (sigue) {
            this.prestamoSeleccionado = sigue;
            this.cargarDetalle();
          } else {
            this.prestamoSeleccionado = null;
            this.detalle = [];
            this.marcados = [];
          }
        },
        error: err => this.aviso = (err?.error?.message ?? err?.error?.mensaje) ?? 'No se pudieron cargar los préstamos.'
      });
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.prestamos.length / this.porPagina));
  }

  get paginas(): number[] {
    return Array.from({ length: this.totalPaginas }, (_, i) => i + 1);
  }

  get prestamosPagina(): PrestamoFila[] {
    const inicio = (this.paginaActual - 1) * this.porPagina;
    return this.prestamos.slice(inicio, inicio + this.porPagina);
  }

  irPagina(n: number) {
    if (n >= 1 && n <= this.totalPaginas) {
      this.paginaActual = n;
    }
  }

  
  seleccionar(prestamo: PrestamoFila) {
    this.prestamoSeleccionado = prestamo;
    this.cargarDetalle();
  }

  private cargarDetalle() {
    if (!this.prestamoSeleccionado) {
      this.detalle = [];
      this.marcados = [];
      return;
    }
    this.prestamosService.detalle(this.prestamoSeleccionado.codp).subscribe(p => {
      this.detalle = p.ejemplares;
      this.marcados = [];
    });
  }

  estaMarcado(d: DetallePrestamo): boolean {
    return d.estado === 0 || this.marcados.includes(d.codinv);
  }

  alternar(d: DetallePrestamo) {
    if (d.estado === 0) {
      return;
    }
    if (this.marcados.includes(d.codinv)) {
      this.marcados = this.marcados.filter(inv => inv !== d.codinv);
    } else {
      this.marcados = [...this.marcados, d.codinv];
    }
  }

  
  pedirGuardar() {
    if (!this.prestamoSeleccionado) {
      this.aviso = 'Seleccione un préstamo.';
      return;
    }
    if (this.marcados.length === 0) {
      this.aviso = 'Marque al menos un ejemplar que se está devolviendo.';
      return;
    }
    this.mensajeConfirmar = this.marcados.length === 1
      ? '¿Desea guardar la devolución de 1 ejemplar?'
      : '¿Desea guardar la devolución de ' + this.marcados.length + ' ejemplares?';
    this.mostrarConfirmar = true;
  }

  aceptar() {
    if (!this.prestamoSeleccionado) {
      return;
    }
    this.devolucionesService
      .crear(this.prestamoSeleccionado.codp, this.loginActual(), this.marcados)
      .subscribe({
        next: () => {
          this.mostrarConfirmar = false;
          this.cargar();
        },
        error: err => {
          this.mostrarConfirmar = false;
          this.aviso = (err?.error?.message ?? err?.error?.mensaje) ?? 'No se pudo guardar la devolución.';
          this.cargarDetalle();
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
