import { filasPorPagina } from '../../../core/utils/filas-por-pagina';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Autor, AutoresService } from '../../../core/services/autores.service';

@Component({
  selector: 'app-gestion-autores',
  imports: [FormsModule],
  templateUrl: './gestion-autores.html',
  styleUrl: './gestion-autores.css'
})
export class GestionAutoresComponent implements OnInit {

  autores: Autor[] = [];
  filtro = '';
  estado = 1;        

  paginaActual = 1;
  get porPagina(): number { return filasPorPagina(15); }

  mostrarModal = false;
  esNuevo = true;
  autorEditar: Autor = { nombre: '', ap: '', am: '', genero: 'M', estado: 1 };
  mensajeError = '';   

  mostrarVer = false;
  autorVer: Autor | null = null;

  mostrarConfirmar = false;
  aviso = '';
  mensajeConfirmar = '';
  accionConfirmar = '';
  autorSeleccionado: Autor | null = null;

  private readonly autoresService = inject(AutoresService);

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.autoresService.getAutores(this.filtro, this.estado).subscribe(datos => {
      this.autores = datos;
      this.paginaActual = 1;
    });
  }

  nombreCompleto(a: Autor): string {
    return ((a.ap ?? '') + ' ' + (a.am ?? '') + ' ' + a.nombre).trim();
  }
  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.autores.length / this.porPagina));
  }

  get paginas(): number[] {
    const lista: number[] = [];
    for (let i = 1; i <= this.totalPaginas; i++) {
      lista.push(i);
    }
    return lista;
  }

  get autoresPagina(): Autor[] {
    const inicio = (this.paginaActual - 1) * this.porPagina;
    return this.autores.slice(inicio, inicio + this.porPagina);
  }

  irPagina(n: number) {
    if (n >= 1 && n <= this.totalPaginas) {
      this.paginaActual = n;
    }
  }
  abrirNuevo() {
    this.esNuevo = true;
    this.mensajeError = '';
    this.autorEditar = { nombre: '', ap: '', am: '', genero: 'M', estado: 1 };
    this.mostrarModal = true;
  }

  abrirEditar(autor: Autor) {
    this.esNuevo = false;
    this.mensajeError = '';
    this.autorEditar = {
      coda: autor.coda,
      nombre: autor.nombre,
      ap: autor.ap,
      am: autor.am,
      genero: autor.genero,
      estado: autor.estado
    };
    this.mostrarModal = true;
  }

  cerrarModal() {
    this.mostrarModal = false;
    this.mensajeError = '';
  }

  pedirGuardar() {
    const nombre = this.autorEditar.nombre?.trim() ?? '';
    const ap = this.autorEditar.ap?.trim() ?? '';
    const am = this.autorEditar.am?.trim() ?? '';
    if (!nombre) { this.mensajeError = 'El nombre es obligatorio.'; return; }
    if (nombre.length > 60) { this.mensajeError = 'El nombre no puede superar 60 caracteres.'; return; }
    if (ap.length > 40) { this.mensajeError = 'El apellido paterno no puede superar 40 caracteres.'; return; }
    if (am.length > 40) { this.mensajeError = 'El apellido materno no puede superar 40 caracteres.'; return; }
    if (!ap && !am) { this.mensajeError = 'El backend requiere al menos un apellido.'; return; }
    if (!['M', 'F'].includes(String(this.autorEditar.genero ?? ''))) { this.mensajeError = 'Seleccione g\u00e9nero M o F.'; return; }
    this.autorEditar.nombre = nombre;
    this.autorEditar.ap = ap;
    this.autorEditar.am = am;
    this.mensajeError = '';
    this.accionConfirmar = 'guardar';
    this.mensajeConfirmar = '¿Desea guardar los datos del autor?';
    this.mostrarConfirmar = true;
  }

  abrirVer(autor: Autor) {
    this.autorVer = autor;
    this.mostrarVer = true;
  }

  cerrarVer() {
    this.mostrarVer = false;
  }

  imprimir() {
    window.print();
  }

  pedirBaja(autor: Autor) {
    this.autorSeleccionado = autor;
    this.accionConfirmar = 'baja';
    this.mensajeConfirmar = '¿Seguro de eliminar al autor "' + this.nombreCompleto(autor) + '"?';
    this.mostrarConfirmar = true;
  }

  pedirHabilitar(autor: Autor) {
    this.autorSeleccionado = autor;
    this.accionConfirmar = 'habilitar';
    this.mensajeConfirmar = '¿Seguro de habilitar al autor "' + this.nombreCompleto(autor) + '"?';
    this.mostrarConfirmar = true;
  }

  aceptar() {
    if (this.accionConfirmar === 'guardar') {
      const peticion = this.esNuevo
        ? this.autoresService.crearAutor(this.autorEditar)
        : this.autoresService.modificarAutor(this.autorEditar);

      peticion.subscribe({
        next: () => this.terminar(),
        error: (err) => this.falla(err, 'No se pudo guardar el autor.')
      });
    } else if (this.accionConfirmar === 'baja' && this.autorSeleccionado) {
      this.autoresService.darDeBajaAutor(this.autorSeleccionado.coda!).subscribe({ next: () => this.terminar(), error: err => this.falla(err, 'No se pudo completar la operación.') });
    } else if (this.accionConfirmar === 'habilitar' && this.autorSeleccionado) {
      this.autoresService.habilitarAutor(this.autorSeleccionado.coda!).subscribe({ next: () => this.terminar(), error: err => this.falla(err, 'No se pudo completar la operación.') });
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

