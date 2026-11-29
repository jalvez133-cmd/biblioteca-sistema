import { filasPorPagina } from '../../../core/utils/filas-por-pagina';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Editorial, EditorialesService } from '../../../core/services/editoriales.service';
@Component({
  selector: 'app-gestion-editoriales',
  imports: [FormsModule],
  templateUrl: './gestion-editoriales.html',
  styleUrl: './gestion-editoriales.css'
})
export class GestionEditorialesComponent implements OnInit {

  editoriales: Editorial[] = [];
  filtro = '';
  estado = 1;   
  aviso = '';
  mensajeError = '';     

  paginaActual = 1;
  get porPagina(): number { return filasPorPagina(10); }


  mostrarModal = false;
  esNueva = true;
  editorialEditar: Editorial = { nombre: '', estado: 1 };
  mostrarConfirmar = false;
  mensajeConfirmar = '';
  accionConfirmar = '';
  editorialSeleccionada: Editorial | null = null;

  private readonly editorialesService = inject(EditorialesService);

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.editorialesService.getEditoriales(this.filtro, this.estado).subscribe(datos => {
      this.editoriales = datos;
      this.paginaActual = 1;
    });
  }
  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.editoriales.length / this.porPagina));
  }

  get paginas(): number[] {
    const lista: number[] = [];
    for (let i = 1; i <= this.totalPaginas; i++) {
      lista.push(i);
    }
    return lista;
  }

  get editorialesPagina(): Editorial[] {
    const inicio = (this.paginaActual - 1) * this.porPagina;
    return this.editoriales.slice(inicio, inicio + this.porPagina);
  }

  irPagina(n: number) {
    if (n >= 1 && n <= this.totalPaginas) {
      this.paginaActual = n;
    }
  }
  abrirNueva() {
    this.mensajeError = '';
    this.esNueva = true;
    this.editorialEditar = { nombre: '', estado: 1 };
    this.mostrarModal = true;
  }

  abrirEditar(editorial: Editorial) {
    this.mensajeError = '';
    this.esNueva = false;
    this.editorialEditar = { code: editorial.code, nombre: editorial.nombre, estado: editorial.estado };
    this.mostrarModal = true;
  }

  cerrarModal() {
    this.mensajeError = '';
    this.mostrarModal = false;
  }

  pedirGuardar() {
    const nombre = this.editorialEditar.nombre?.trim() ?? '';
    if (!nombre) { this.mensajeError = 'El nombre de la editorial es obligatorio.'; return; }
    if (nombre.length > 40) { this.mensajeError = 'El nombre de la editorial no puede superar 40 caracteres.'; return; }
    this.editorialEditar.nombre = nombre;
    this.accionConfirmar = 'guardar';
    this.mensajeConfirmar = this.esNueva ? '\u00bfDesea guardar los datos de la editorial?' : '\u00bfDesea modificar los datos de la editorial?';
    this.mostrarConfirmar = true;
  }

  pedirBaja(editorial: Editorial) {
    this.editorialSeleccionada = editorial;
    this.accionConfirmar = 'baja';
    this.mensajeConfirmar = '¿Desea dar de baja la editorial "' + editorial.nombre + '"?';
    this.mostrarConfirmar = true;
  }

  pedirHabilitar(editorial: Editorial) {
    this.editorialSeleccionada = editorial;
    this.accionConfirmar = 'habilitar';
    this.mensajeConfirmar = '¿Desea habilitar la editorial "' + editorial.nombre + '"?';
    this.mostrarConfirmar = true;
  }
  aceptar() {
    if (this.accionConfirmar === 'guardar') {
      if (this.esNueva) {
        this.editorialesService.crearEditorial(this.editorialEditar).subscribe({ next: () => this.terminar(), error: err => this.falla(err, 'No se pudo completar la operación.') });
      } else {
        this.editorialesService.modificarEditorial(this.editorialEditar).subscribe({ next: () => this.terminar(), error: err => this.falla(err, 'No se pudo completar la operación.') });
      }
    } else if (this.accionConfirmar === 'baja' && this.editorialSeleccionada) {
      this.editorialesService.darDeBajaEditorial(this.editorialSeleccionada.code!).subscribe({ next: () => this.terminar(), error: err => this.falla(err, 'No se pudo completar la operación.') });
    } else if (this.accionConfirmar === 'habilitar' && this.editorialSeleccionada) {
      this.editorialesService.habilitarEditorial(this.editorialSeleccionada.code!).subscribe({ next: () => this.terminar(), error: err => this.falla(err, 'No se pudo completar la operación.') });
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
