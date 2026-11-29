import { filasPorPagina } from '../../../core/utils/filas-por-pagina';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  DetallePrestamo,
  EjemplarLibre,
  Estudiante,
  PrestamoFila,
  PrestamosService
} from '../../../core/services/prestamos.service';

@Component({
  selector: 'app-gestion-prestamos',
  imports: [FormsModule],
  templateUrl: './gestion-prestamos.html',
  styleUrl: './gestion-prestamos.css'
})
export class GestionPrestamosComponent implements OnInit {

  
  prestamos: PrestamoFila[] = [];
  fechaInicio = '';
  fechaFin = '';
  filtroEstudiante = '';
  estado = 1;                 
  paginaActual = 1;
  get porPagina(): number { return filasPorPagina(15); }

  prestamoSeleccionado: PrestamoFila | null = null;
  detalle: DetallePrestamo[] = [];

  
  mostrarModal = false;
  estudiantes: Estudiante[] = [];
  libres: EjemplarLibre[] = [];
  form = { fecha: '', fini: '', ffin: '', tipopres: 0, ci: '' };
  filasEj: (number | null)[] = [null];
  errorForm = '';

  
  mostrarConfirmar = false;
  mensajeConfirmar = '';
  accionConfirmar = '';
  prestamoABajar: PrestamoFila | null = null;
  aviso = '';

  private readonly prestamosService = inject(PrestamosService);

  ngOnInit() {
    this.cargar();
  }

  
private loginActual(): string {
  try {
    const raw = localStorage.getItem('currentUser') ?? sessionStorage.getItem('currentUser');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.username) return parsed.username;
    }
  } catch {
    
  }
  return sessionStorage.getItem('login') ?? localStorage.getItem('login') ?? '';
}

  private hoy(): string {
    const d = new Date();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mes}-${dia}`;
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
    this.prestamosService
      .buscar(this.fechaInicio, this.fechaFin, this.filtroEstudiante, this.estado)
      .subscribe({
        next: datos => {
          this.prestamos = datos;
          this.paginaActual = 1;
          const sigue = datos.some(p => p.codp === this.prestamoSeleccionado?.codp);
          if (!sigue) {
            this.prestamoSeleccionado = null;
            this.detalle = [];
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
      return;
    }
    this.prestamosService.detalle(this.prestamoSeleccionado.codp)
      .subscribe(p => this.detalle = p.ejemplares);
  }

  
abrirNuevo() {
  const hoy = this.hoy();
  this.form = { fecha: hoy, fini: hoy, ffin: hoy, tipopres: 0, ci: '' };
  this.filasEj = [null];
  this.errorForm = '';
  this.estudiantes = [];
  this.libres = [];

  this.prestamosService.getEstudiantes().subscribe({
    next: (d) => (this.estudiantes = d),
    error: (err) => {
      console.error('Error cargando estudiantes:', err);
      this.errorForm = (err?.error?.message ?? err?.error?.mensaje) ?? `Error ${err?.status || ''} al cargar estudiantes.`;
    },
  });

  this.prestamosService.getLibres().subscribe({
    next: (d) => (this.libres = d),
    error: (err) => {
      console.error('Error cargando ejemplares libres:', err);
      if (!this.errorForm) {
        this.errorForm = (err?.error?.message ?? err?.error?.mensaje) ?? `Error ${err?.status || ''} al cargar ejemplares libres.`;
      }
    },
  });

  this.mostrarModal = true;
}

  cerrarModal() {
    this.mostrarModal = false;
  }

  agregarFila() {
    this.filasEj.push(null);
  }

  quitarFila(indice: number) {
    this.filasEj.splice(indice, 1);
    if (this.filasEj.length === 0) {
      this.filasEj.push(null);
    }
  }

  
  opcionesFila(indice: number): EjemplarLibre[] {
    return this.libres.filter(l =>
      l.codinv === this.filasEj[indice] || !this.filasEj.includes(l.codinv));
  }

  cambiarTipoPrestamo(tipo: number): void {
    this.form.tipopres = Number(tipo);
    if (this.form.tipopres === 2) this.form.ffin = this.form.fini;
  }

  cambiarFechaInicio(fecha: string): void {
    this.form.fini = fecha;
    if (this.form.tipopres === 2) this.form.ffin = fecha;
  }
  pedirGuardar() {
    this.errorForm = '';

    if (!this.form.fecha || !this.form.fini || !this.form.ffin) {
      this.errorForm = 'Seleccione la fecha, la fecha de inicio y la fecha fin.';
      return;
    }
    if (this.form.ffin < this.form.fini) {
      this.errorForm = 'La fecha fin no puede ser anterior a la fecha de inicio.';
      return;
    }
    if (!this.form.tipopres) {
      this.errorForm = 'Seleccione el tipo de préstamo.';
      return;
    }
    if (!this.form.ci) {
      this.errorForm = 'Seleccione un estudiante.';
      return;
    }
    if (this.filasEj.some(f => f === null)) {
      this.errorForm = 'Seleccione un ejemplar en cada fila o elimine las filas vacías.';
      return;
    }

    const seleccionados = this.filasEj.filter((f): f is number => f !== null);
    if (new Set(seleccionados).size !== seleccionados.length) {
      this.errorForm = 'No puede seleccionar el mismo ejemplar mas de una vez.';
      return;
    }
    this.accionConfirmar = 'guardar';
    this.mensajeConfirmar = '¿Desea guardar los datos del préstamo?';
    this.mostrarConfirmar = true;
  }

  private guardar() {
    this.prestamosService.crear({
      fecha: this.form.fecha,
      fini: this.form.fini,
      ffin: this.form.ffin,
      tipopres: this.form.tipopres,
      ci: this.form.ci,
      login: this.loginActual(),
      ejemplares: this.filasEj.filter((f): f is number => f !== null)
    }).subscribe({
      next: () => {
        this.mostrarConfirmar = false;
        this.mostrarModal = false;
        this.cargar();
      },
      error: err => {
        this.mostrarConfirmar = false;
        this.errorForm = (err?.error?.message ?? err?.error?.mensaje) ?? 'No se pudo guardar el préstamo.';
        
        this.prestamosService.getLibres().subscribe(d => this.libres = d);
      }
    });
  }

  
  pedirBaja(prestamo: PrestamoFila) {
    this.prestamosService.detalle(prestamo.codp).subscribe({
      next: detalle => {
        if (detalle.ejemplares.some(ejemplar => ejemplar.estado === 0)) {
          this.aviso = 'El pr\u00e9stamo tiene devoluciones registradas. Anule primero las devoluciones (B-14).';
          return;
        }
        this.prestamoABajar = prestamo;
        this.accionConfirmar = 'baja';
        this.mensajeConfirmar = '\u00bfSeguro de eliminar el pr\u00e9stamo ' + prestamo.codp + '?';
        this.mostrarConfirmar = true;
      },
      error: err => console.log('Error al consultar el detalle del pr\u00e9stamo:', err)
    });
  }

  
  aceptar() {
    if (this.accionConfirmar === 'guardar') {
      this.guardar();
    } else if (this.accionConfirmar === 'baja' && this.prestamoABajar) {
      this.prestamosService.eliminar(this.prestamoABajar.codp).subscribe({
        next: () => {
          this.mostrarConfirmar = false;
          this.cargar();
        },
        error: err => {
          this.mostrarConfirmar = false;
          this.aviso = (err?.error?.message ?? err?.error?.mensaje) ?? 'No se pudo eliminar el préstamo.';
        }
      });
    }
  }

  cancelar() {
    this.mostrarConfirmar = false;
  }

  cerrarAviso() {
    this.aviso = '';
  }

  
  private esc(texto: string | null | undefined): string {
    return (texto ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  imprimir(fila: PrestamoFila) {
    this.prestamosService.detalle(fila.codp).subscribe(p => {
      const filas = p.ejemplares
        .map(e => `<tr><td>${e.codinv}</td><td>${this.esc(e.titulo)}</td>`
          + `<td>${e.estado === 1 ? 'Prestado' : 'Devuelto'}</td></tr>`)
        .join('');

      const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Comprobante de préstamo ${p.codp}</title>
<style>
  body { font-family: Arial, sans-serif; margin: 40px; color: #111; }
  h1 { font-size: 22px; border-bottom: 2px solid #333; padding-bottom: 8px; }
  table { border-collapse: collapse; width: 100%; margin-top: 16px; }
  th, td { text-align: left; padding: 8px 10px; border: 1px solid #999; }
  th { background: #eee; }
  .firmas { display: flex; justify-content: space-around; margin-top: 80px; }
  .firmas div { border-top: 1px solid #333; padding-top: 6px; width: 35%; text-align: center; }
</style>
</head>
<body>
<h1>Comprobante de Préstamo Nº ${p.codp}</h1>
<table>
  <tr><th>Fecha</th><td>${this.fechaCorta(p.fecha)}</td></tr>
  <tr><th>Estudiante</th><td>${this.esc(p.estudiante)} (CI: ${this.esc(p.ci)})</td></tr>
  <tr><th>Tipo de préstamo</th><td>${this.tipoTexto(p.tipopres)}</td></tr>
  <tr><th>Fecha de inicio</th><td>${this.fechaCorta(p.fini)}</td></tr>
  <tr><th>Fecha fin</th><td>${this.fechaCorta(p.ffin)}</td></tr>
  <tr><th>Registrado por</th><td>${this.esc(p.login)}</td></tr>
  <tr><th>Estado</th><td>${p.estado === 1 ? 'Activo' : 'Baja'}</td></tr>
</table>
<table>
  <thead><tr><th>Cod. Inv.</th><th>Título del ejemplar</th><th>Estado</th></tr></thead>
  <tbody>${filas}</tbody>
</table>
<div class="firmas"><div>Bibliotecario</div><div>Estudiante</div></div>
</body>
</html>`;

      const ventana = window.open('', '_blank');
      if (!ventana) {
        this.aviso = 'El navegador bloqueó la ventana de impresión. Permita las ventanas emergentes.';
        return;
      }
      ventana.document.write(html);
      ventana.document.close();
      ventana.focus();
      ventana.print();
    });
  }
}
