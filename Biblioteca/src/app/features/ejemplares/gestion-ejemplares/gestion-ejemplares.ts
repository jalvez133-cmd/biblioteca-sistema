import { filasPorPagina } from '../../../core/utils/filas-por-pagina';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TextoFila, TextosService } from '../../../core/services/textos.service';
import { EjemplarFila, EjemplaresService } from '../../../core/services/ejemplares.service';

@Component({
  selector: 'app-gestion-ejemplares',
  imports: [FormsModule],
  templateUrl: './gestion-ejemplares.html',
  styleUrl: './gestion-ejemplares.css'
})
export class GestionEjemplaresComponent implements OnInit {

  get porPagina(): number { return filasPorPagina(10); }

  
  textos: TextoFila[] = [];
  listaEditoriales: any[] = [];
  listaAreas: any[] = [];
  listaTipos: any[] = [];

  filtro = '';
  codeSel: number | null = null;      
  codaSel: number | null = null;      
  codtipoSel: number | null = null;   
  modoTexto = 'activos';              
  paginaTexto = 1;
  textoSeleccionado: TextoFila | null = null;

  
  ejemplares: EjemplarFila[] = [];
  estadoEjemplar = 1;                 
  paginaEjemplar = 1;

  
  mostrarModal = false;
  esNuevo = true;
  invAnterior = 0;
  invNuevo: number | null = null;
  errorForm = '';

  
  mostrarConfirmar = false;
  mensajeConfirmar = '';
  accionConfirmar = '';
  ejemplarSeleccionado: EjemplarFila | null = null;
  aviso = '';

  private readonly textosService = inject(TextosService);
  private readonly ejemplaresService = inject(EjemplaresService);

  ngOnInit() {
    this.textosService.listarEditoriales().subscribe(d => this.listaEditoriales = d);
    this.textosService.listarAreas().subscribe(d => this.listaAreas = d);
    this.textosService.listarTipos().subscribe(d => this.listaTipos = d);
    this.cargarTextos();
  }

  
  private loginActual(): string {
    return sessionStorage.getItem('login') ?? localStorage.getItem('login') ?? '';
  }

cargarTextos() {
  console.log('Buscando textos...');
  console.log('Filtro:', this.filtro);
  console.log('Modo:', this.modoTexto);
  console.log('Editorial:', this.codeSel);
  console.log('Área:', this.codaSel);
  console.log('Tipo:', this.codtipoSel);

  this.textosService.listar(
    this.filtro,
    this.modoTexto,
    this.codeSel ?? undefined,
    this.codaSel ?? undefined,
    this.codtipoSel ?? undefined
  ).subscribe({
    next: datos => {
      console.log('Textos recibidos:', datos);

      this.textos = datos;
      this.paginaTexto = 1;

      const sigue = datos.some(
        t => t.codt === this.textoSeleccionado?.codt
      );

      if (!sigue) {
        this.textoSeleccionado = null;
        this.ejemplares = [];
      }
    },
    error: error => {
      console.error('Error al cargar textos:', error);
      this.textos = [];
      this.textoSeleccionado = null;
      this.ejemplares = [];
      this.aviso = 'No se pudieron cargar los textos.';
    }
  });
}

  get totalPaginasTexto(): number {
    return Math.max(1, Math.ceil(this.textos.length / this.porPagina));
  }

  get paginasTexto(): number[] {
    return Array.from({ length: this.totalPaginasTexto }, (_, i) => i + 1);
  }

  get textosPagina(): TextoFila[] {
    const inicio = (this.paginaTexto - 1) * this.porPagina;
    return this.textos.slice(inicio, inicio + this.porPagina);
  }

  irPaginaTexto(n: number) {
    if (n >= 1 && n <= this.totalPaginasTexto) {
      this.paginaTexto = n;
    }
  }

  seleccionarTexto(texto: TextoFila) {
    this.textoSeleccionado = texto;
    this.cargarEjemplares(true);
  }

  
  cargarEjemplares(reiniciarPagina: boolean) {
    if (!this.textoSeleccionado) {
      this.ejemplares = [];
      return;
    }
    this.ejemplaresService
      .getEjemplares(this.textoSeleccionado.codt, this.estadoEjemplar)
      .subscribe(datos => {
        this.ejemplares = datos;
        if (reiniciarPagina) {
          this.paginaEjemplar = 1;
        } else if (this.paginaEjemplar > this.totalPaginasEjemplar) {
          this.paginaEjemplar = this.totalPaginasEjemplar;
        }
      });
  }

  get totalPaginasEjemplar(): number {
    return Math.max(1, Math.ceil(this.ejemplares.length / this.porPagina));
  }

  get paginasEjemplar(): number[] {
    return Array.from({ length: this.totalPaginasEjemplar }, (_, i) => i + 1);
  }

  get ejemplaresPagina(): EjemplarFila[] {
    const inicio = (this.paginaEjemplar - 1) * this.porPagina;
    return this.ejemplares.slice(inicio, inicio + this.porPagina);
  }

  irPaginaEjemplar(n: number) {
    if (n >= 1 && n <= this.totalPaginasEjemplar) {
      this.paginaEjemplar = n;
    }
  }

  
  abrirNuevo() {
    if (!this.textoSeleccionado) {
      this.aviso = 'Seleccione un texto para adicionar ejemplares.';
      return;
    }
    if (this.textoSeleccionado.estado !== 1) {
      this.aviso = 'No se pueden gestionar ejemplares de un texto dado de baja.';
      return;
    }
    this.esNuevo = true;
    this.invAnterior = 0;
    this.invNuevo = null;
    this.errorForm = '';
    this.mostrarModal = true;
  }

  abrirEditar(ej: EjemplarFila) {
    if (!this.textoSeleccionado || this.textoSeleccionado.estado !== 1) return;
    if (ej.disponible !== 1) { this.aviso = 'No se puede modificar el inventario de un ejemplar prestado.'; return; }
    this.esNuevo = false;
    this.invAnterior = ej.codinv;
    this.invNuevo = null;
    this.errorForm = '';
    this.mostrarModal = true;
  }

  cerrarModal() {
    this.mostrarModal = false;
  }

  pedirGuardar() {
    this.errorForm = '';
    if (this.invNuevo === null || !Number.isInteger(this.invNuevo) || this.invNuevo <= 0) {
      this.errorForm = 'Ingrese un número de inventario válido (entero mayor a 0).';
      return;
    }
    this.accionConfirmar = 'guardar';
    this.mensajeConfirmar = this.esNuevo
      ? '¿Desea guardar los datos del ejemplar?'
      : '¿Desea modificar los datos del ejemplar?';
    this.mostrarConfirmar = true;
  }

  
  pedirBaja(ej: EjemplarFila) {
    if (!this.textoSeleccionado || this.textoSeleccionado.estado !== 1) return;
    if (ej.disponible !== 1) { this.aviso = 'No se puede dar de baja un ejemplar prestado.'; return; }
    this.ejemplarSeleccionado = ej;
    this.accionConfirmar = 'baja';
    this.mensajeConfirmar = '¿Seguro de eliminar el ejemplar ' + ej.codinv + '?';
    this.mostrarConfirmar = true;
  }

  pedirHabilitar(ej: EjemplarFila) {
    if (!this.textoSeleccionado || this.textoSeleccionado.estado !== 1) return;
    this.ejemplarSeleccionado = ej;
    this.accionConfirmar = 'habilitar';
    this.mensajeConfirmar = '¿Seguro de habilitar el ejemplar ' + ej.codinv + '?';
    this.mostrarConfirmar = true;
  }

  
  aceptar() {
    if (this.accionConfirmar === 'guardar') {
      this.guardar();
    } else if (this.accionConfirmar === 'baja' && this.ejemplarSeleccionado) {
      this.ejemplaresService
        .darDeBaja(this.ejemplarSeleccionado.codinv, this.loginActual())
        .subscribe({
          next: () => this.terminar(),
          error: err => this.fallaAviso(err, 'No se pudo dar de baja el ejemplar.')
        });
    } else if (this.accionConfirmar === 'habilitar' && this.ejemplarSeleccionado) {
      this.ejemplaresService
        .habilitar(this.ejemplarSeleccionado.codinv)
        .subscribe({
          next: () => this.terminar(),
          error: err => this.fallaAviso(err, 'No se pudo habilitar el ejemplar.')
        });
    }
  }

  private guardar() {
    const peticion = this.esNuevo
      ? this.ejemplaresService.crear(this.textoSeleccionado!.codt, this.invNuevo!, this.loginActual())
      : this.ejemplaresService.modificar(this.invAnterior, this.invNuevo!);

    peticion.subscribe({
      next: () => this.terminar(),
      error: err => {
        this.mostrarConfirmar = false;
        this.errorForm = (err?.error?.message ?? err?.error?.mensaje) ?? 'No se pudo guardar el ejemplar.';
      }
    });
  }

  private fallaAviso(err: any, porDefecto: string) {
    this.mostrarConfirmar = false;
    this.aviso = (err?.error?.message ?? err?.error?.mensaje) ?? porDefecto;
  }

  cancelar() {
    this.mostrarConfirmar = false;
  }

  cerrarAviso() {
    this.aviso = '';
  }

  terminar() {
    this.mostrarConfirmar = false;
    this.mostrarModal = false;
    this.cargarEjemplares(false);
  }
}
