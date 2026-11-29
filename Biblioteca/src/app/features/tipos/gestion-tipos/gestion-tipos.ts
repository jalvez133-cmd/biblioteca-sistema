import { filasPorPagina } from '../../../core/utils/filas-por-pagina';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Tipo, TiposService } from '../../../core/services/tipos.service';

@Component({
  selector: 'app-gestion-tipos',
  imports: [FormsModule],
  templateUrl: './gestion-tipos.html',
  styleUrl: './gestion-tipos.css'
})
export class GestionTiposComponent implements OnInit {

  tipos: Tipo[] = [];
  filtro = '';
  estado = 1;         

  paginaActual = 1;
  get porPagina(): number { return filasPorPagina(10); }

 
  mostrarModal = false;
  esNuevo = true;
  tipoEditar: Tipo = { nombre: '', estado: 1, sw: 0 };
  conDocumento = false;   


  mostrarConfirmar = false;
  aviso = '';
  mensajeError = '';
  mensajeConfirmar = '';
  accionConfirmar = '';
  tipoSeleccionado: Tipo | null = null;

  private readonly tiposService = inject(TiposService);

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.tiposService.getTipos(this.filtro, this.estado).subscribe(datos => {
      this.tipos = datos;
      this.paginaActual = 1;
    });
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.tipos.length / this.porPagina));
  }

  get paginas(): number[] {
    const lista: number[] = [];
    for (let i = 1; i <= this.totalPaginas; i++) {
      lista.push(i);
    }
    return lista;
  }

  get tiposPagina(): Tipo[] {
    const inicio = (this.paginaActual - 1) * this.porPagina;
    return this.tipos.slice(inicio, inicio + this.porPagina);
  }

  irPagina(n: number) {
    if (n >= 1 && n <= this.totalPaginas) {
      this.paginaActual = n;
    }
  }

  abrirNuevo() {
    this.mensajeError = '';
    this.esNuevo = true;
    this.tipoEditar = { nombre: '', estado: 1, sw: 0 };
    this.conDocumento = false;
    this.mostrarModal = true;
  }

  abrirEditar(tipo: Tipo) {
    this.mensajeError = '';
    this.esNuevo = false;
    this.tipoEditar = { codtipo: tipo.codtipo, nombre: tipo.nombre, estado: tipo.estado, sw: tipo.sw };
    this.conDocumento = tipo.sw === 1;
    this.mostrarModal = true;
  }

  cerrarModal() {
    this.mensajeError = '';
    this.mostrarModal = false;
  }

  pedirGuardar() {
    const nombre = this.tipoEditar.nombre?.trim() ?? '';
    if (!nombre) { this.mensajeError = 'El nombre del tipo es obligatorio.'; return; }
    if (nombre.length > 40) { this.mensajeError = 'El nombre del tipo no puede superar 40 caracteres.'; return; }
    this.tipoEditar.nombre = nombre;
    this.accionConfirmar = 'guardar';
    this.mensajeConfirmar = this.esNuevo ? '\u00bfDesea guardar los datos del tipo?' : '\u00bfDesea modificar los datos del tipo?';
    this.mostrarConfirmar = true;
  }

 
  pedirBaja(tipo: Tipo) {
    this.tipoSeleccionado = tipo;
    this.accionConfirmar = 'baja';
    this.mensajeConfirmar = '¿Desea dar de baja el tipo "' + tipo.nombre + '"?';
    this.mostrarConfirmar = true;
  }

  pedirHabilitar(tipo: Tipo) {
    this.tipoSeleccionado = tipo;
    this.accionConfirmar = 'habilitar';
    this.mensajeConfirmar = '¿Desea habilitar el tipo "' + tipo.nombre + '"?';
    this.mostrarConfirmar = true;
  }

  aceptar() {
    if (this.accionConfirmar === 'guardar') {
      this.tipoEditar.sw = this.conDocumento ? 1 : 0;
      if (this.esNuevo) {
        this.tiposService.crearTipo(this.tipoEditar).subscribe({ next: () => this.terminar(), error: err => this.falla(err, 'No se pudo completar la operación.') });
      } else {
        this.tiposService.modificarTipo(this.tipoEditar).subscribe({ next: () => this.terminar(), error: err => this.falla(err, 'No se pudo completar la operación.') });
      }
    } else if (this.accionConfirmar === 'baja' && this.tipoSeleccionado) {
      this.tiposService.darDeBajaTipo(this.tipoSeleccionado.codtipo!).subscribe({ next: () => this.terminar(), error: err => this.falla(err, 'No se pudo completar la operación.') });
    } else if (this.accionConfirmar === 'habilitar' && this.tipoSeleccionado) {
      this.tiposService.habilitarTipo(this.tipoSeleccionado.codtipo!).subscribe({ next: () => this.terminar(), error: err => this.falla(err, 'No se pudo completar la operación.') });
    }
  }

  cancelar() {
    this.mostrarConfirmar = false;
  }

  terminar() {
    this.mostrarConfirmar = false;
    this.mostrarModal = false;
    this.cargar();
  }

  private falla(_err: unknown, _porDefecto: string) {
    this.mostrarConfirmar = false;
  }

  cerrarAviso() {
    this.aviso = '';
  }
}

