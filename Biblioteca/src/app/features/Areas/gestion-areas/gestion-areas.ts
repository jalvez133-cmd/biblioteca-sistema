import { filasPorPagina } from '../../../core/utils/filas-por-pagina';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Area, AreasService } from '../../../core/services/areas.service';

@Component({
  selector: 'app-gestion-areas',
  imports: [FormsModule],
  templateUrl: './gestion-areas.html',
  styleUrl: './gestion-areas.css'
})
export class GestionAreasComponent implements OnInit {

  areas: Area[] = [];
  filtro = '';
  estado = 1;       

  paginaActual = 1;
  get porPagina(): number { return filasPorPagina(10); }

  mostrarModal = false;
  esNueva = true;
  areaEditar: Area = { coda: 0, nombre: '', estado: 1 };
  mensajeError = '';
  

  mostrarConfirmar = false;
  aviso = '';
  mensajeConfirmar = '';
  accionConfirmar = '';
  areaSeleccionada: Area | null = null;

  private readonly areasService = inject(AreasService);

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.areasService.getAreas(this.filtro, this.estado).subscribe(datos => {
      this.areas = datos;
      this.paginaActual = 1;
    });
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.areas.length / this.porPagina));
  }

  get paginas(): number[] {
    const lista: number[] = [];
    for (let i = 1; i <= this.totalPaginas; i++) {
      lista.push(i);
    }
    return lista;
  }

  get areasPagina(): Area[] {
    const inicio = (this.paginaActual - 1) * this.porPagina;
    return this.areas.slice(inicio, inicio + this.porPagina);
  }

  irPagina(n: number) {
    if (n >= 1 && n <= this.totalPaginas) {
      this.paginaActual = n;
    }
  }

  abrirNueva() {
    this.esNueva = true;
    this.mensajeError = '';
    this.areaEditar = { nombre: '', estado: 1, observacion: '' };
    this.mostrarModal = true;
  }

  abrirEditar(area: Area) {
    this.esNueva = false;
    this.mensajeError = '';
    this.areaEditar = {
      coda: area.coda,
      nombre: area.nombre,
      estado: area.estado,
      observacion: area.observacion
    };
    this.mostrarModal = true;
  }

  cerrarModal() {
    this.mostrarModal = false;
    this.mensajeError = '';
  }

  pedirGuardar() {
    const nombre = this.areaEditar.nombre?.trim() ?? '';
    if (!nombre) { this.mensajeError = 'El nombre del \u00e1rea es obligatorio.'; return; }
    if (nombre.length > 40) { this.mensajeError = 'El nombre del \u00e1rea no puede superar 40 caracteres.'; return; }
    this.areasService.getAreas('', -1).subscribe({
      next: existentes => {
        const repetida = existentes.some(a => a.coda !== this.areaEditar.coda && a.nombre.trim().toLocaleLowerCase() === nombre.toLocaleLowerCase());
        if (repetida) { this.mensajeError = 'Ya existe un \u00e1rea con ese nombre.'; return; }
        this.areaEditar.nombre = nombre;
        this.accionConfirmar = 'guardar';
        this.mensajeConfirmar = this.esNueva ? '\u00bfDesea guardar los datos del \u00e1rea?' : '\u00bfDesea modificar los datos del \u00e1rea?';
        this.mostrarConfirmar = true;
      },
      error: () => {}
    });
  }

  pedirBaja(area: Area) {
    this.areaSeleccionada = area;
    this.accionConfirmar = 'baja';
    this.mensajeConfirmar = '¿Desea dar de baja el área "' + area.nombre + '"?';
    this.mostrarConfirmar = true;
  }

  pedirHabilitar(area: Area) {
    this.areaSeleccionada = area;
    this.accionConfirmar = 'habilitar';
    this.mensajeConfirmar = '¿Desea habilitar el área "' + area.nombre + '"?';
    this.mostrarConfirmar = true;
  }

  aceptar() {
    if (this.accionConfirmar === 'guardar') {
      console.log('Enviando al backend:', this.areaEditar);

      const peticion = this.esNueva
        ? this.areasService.crearArea(this.areaEditar)
        : this.areasService.modificarArea(this.areaEditar);

      peticion.subscribe({
        next: (respuesta) => {
          console.log('Respuesta del backend:', respuesta);
          this.terminar();
        },
        error: (err) => this.falla(err, 'No se pudo guardar el \u00e1rea.')
      });
    } else if (this.accionConfirmar === 'baja' && this.areaSeleccionada) {
      this.areasService.darDeBajaArea(this.areaSeleccionada.coda!).subscribe({ next: () => this.terminar(), error: err => this.falla(err, 'No se pudo completar la operación.') });
    } else if (this.accionConfirmar === 'habilitar' && this.areaSeleccionada) {
      this.areasService.habilitarArea(this.areaSeleccionada.coda!).subscribe({ next: () => this.terminar(), error: err => this.falla(err, 'No se pudo completar la operación.') });
    }
  }

  cancelar() {
    this.mostrarConfirmar = false;
  }

  terminar() {
    this.mostrarConfirmar = false;
    this.mostrarModal = false;
    this.mensajeError = '';
    this.cargar();
  }

  private falla(_err: unknown, _porDefecto: string) {
    this.mostrarConfirmar = false;
  }

  cerrarAviso() {
    this.aviso = '';
  }
}

