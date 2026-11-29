
import { filasPorPagina } from '../../../core/utils/filas-por-pagina';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  TextosService,
  TextoFila,
  TipoTexto,
  AutorTexto,
  TextoGuardar
} from '../../../core/services/textos.service';

@Component({
  selector: 'app-gestion-textos',
  imports: [FormsModule],
  templateUrl: './gestion-textos.html',
  styleUrl: './gestion-textos.css'
})
export class GestionTextosComponent implements OnInit {

  private textosService = inject(TextosService);

  textos: TextoFila[] = [];
  areas: any[] = [];
  editoriales: any[] = [];
  autores: AutorTexto[] = [];
  tipos: TipoTexto[] = [];

  filtro = '';
  modo = 'activos';

  editorialSeleccionada: number | null = null;
  areaSeleccionada: number | null = null;
  tipoSeleccionado: number | null = null;

  paginaActual = 1;
  get registrosPorPagina(): number { return filasPorPagina(15); }

  cargando = false;
  mensaje = '';

  mostrarFormulario = false;
  editando = false;
  codtEditar: number | null = null;

  archivo: File | null = null;
  nombreArchivo = '';

  texto: TextoGuardar = this.textoVacio();

  autoresSeleccionados: (number | null)[] = [null];

  ngOnInit(): void {
    this.cargarCombos();
    this.listarTextos();
  }

  textoVacio(): TextoGuardar {
    return {
      titulo: '',
      resumen: '',
      isbn: '',
      edicion: 1,
      fechapub: '',
      coda: 0,
      code: 0,
      codtipo: 0,
      autores: []
    };
  }

  cargarCombos(): void {
    this.textosService.listarAreas().subscribe({
      next: datos => this.areas = datos,
      error: error => console.error('Error al cargar áreas', error)
    });

    this.textosService.listarEditoriales().subscribe({
      next: datos => this.editoriales = datos,
      error: error => console.error('Error al cargar editoriales', error)
    });

    this.textosService.listarAutores().subscribe({
      next: datos => this.autores = datos,
      error: error => console.error('Error al cargar autores', error)
    });

    this.textosService.listarTipos().subscribe({
      next: datos => this.tipos = datos,
      error: error => console.error('Error al cargar tipos', error)
    });
  }

  listarTextos(): void {
    this.cargando = true;
    this.mensaje = '';

    this.textosService.listar(
      this.filtro,
      this.modo,
      this.editorialSeleccionada ?? undefined,
      this.areaSeleccionada ?? undefined,
      this.tipoSeleccionado ?? undefined
    ).subscribe({
      next: datos => {
        this.textos = datos;
        this.paginaActual = 1;
        this.cargando = false;
      },
      error: error => {
        console.error('Error al listar textos', error);
        this.cargando = false;
      }
    });
  }

  limpiarFiltros(): void {
    this.filtro = '';
    this.modo = 'activos';
    this.editorialSeleccionada = null;
    this.areaSeleccionada = null;
    this.tipoSeleccionado = null;
    this.listarTextos();
  }

  get textosPaginados(): TextoFila[] {
    const inicio = (this.paginaActual - 1) * this.registrosPorPagina;
    return this.textos.slice(inicio, inicio + this.registrosPorPagina);
  }

  get totalPaginas(): number {
    return Math.ceil(this.textos.length / this.registrosPorPagina);
  }

  cambiarPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas) {
      this.paginaActual = pagina;
    }
  }

  nuevoTexto(): void {
    this.texto = this.textoVacio();
    this.autoresSeleccionados = [null];
    this.archivo = null;
    this.nombreArchivo = '';
    this.codtEditar = null;
    this.editando = false;
    this.mensaje = '';
    this.mostrarFormulario = true;
  }

  agregarAutor(): void {
    this.autoresSeleccionados.push(null);
  }

  quitarAutor(indice: number): void {
    if (this.autoresSeleccionados.length > 1) {
      this.autoresSeleccionados.splice(indice, 1);
    }
  }

  seleccionarArchivo(event: Event): void {
    const elemento = event.target as HTMLInputElement;
    const archivo = elemento.files?.[0];

    if (!archivo) {
      this.archivo = null;
      this.nombreArchivo = '';
      return;
    }

    if (!archivo.name.toLowerCase().endsWith('.pdf')) {
      this.mensaje = 'Solamente se permiten archivos PDF.';
      elemento.value = '';
      this.archivo = null;
      this.nombreArchivo = '';
      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      this.mensaje = 'El PDF no debe superar los 5 MB.';
      elemento.value = '';
      this.archivo = null;
      this.nombreArchivo = '';
      return;
    }

    this.archivo = archivo;
    this.nombreArchivo = archivo.name;
    this.mensaje = '';
  }

  get tipoSeleccionadoActual(): TipoTexto | undefined {
    return this.tipos.find(
      t => t.codtipo === Number(this.texto.codtipo)
    );
  }

  mostrarConfirmar = false;
  mostrarVerTexto = false;
  textoVer: TextoFila | null = null;
  mensajeConfirmar = '';
  estadoPendiente: { texto: TextoFila; estado: number } | null = null;

  guardarTexto(): void {
    this.texto.autores = this.autoresSeleccionados
      .filter((codigo): codigo is number => codigo !== null)
      .map(Number);

    const titulo = this.texto.titulo.trim();
    const isbn = String(this.texto.isbn ?? '').trim();
    const resumen = String(this.texto.resumen ?? '');
    const edicion = String(this.texto.edicion ?? '').trim();

    if (!titulo) return this.validacion('El t\u00edtulo es obligatorio.');
    if (titulo.length > 150) return this.validacion('El t\u00edtulo no puede superar 150 caracteres.');
    if (isbn.length > 20) return this.validacion('El ISBN no puede superar 20 caracteres.');
    if (edicion && !/^\d+$/.test(edicion)) return this.validacion('La edici\u00f3n debe ser un n\u00famero entero.');
    if (resumen.length > 1000) return this.validacion('El resumen no puede superar 1000 caracteres.');
    if (!this.texto.coda || !this.texto.code || !this.texto.codtipo) {
      return this.validacion('Seleccione \u00e1rea, editorial y tipo.');
    }

    const autores = this.texto.autores;
    if (autores.length === 0) return this.validacion('Asigne al menos un autor.');
    if (new Set(autores).size !== autores.length) return this.validacion('No se puede asignar el mismo autor m\u00e1s de una vez.');
    if (this.autoresSeleccionados.some(codigo => codigo === null)) {
      return this.validacion('Seleccione un autor o elimine la fila vac\u00eda.');
    }
    if (this.tipoSeleccionadoActual?.sw === 1 && !this.archivo && !this.editando) {
      return this.validacion('Debe seleccionar el documento PDF.');
    }

    this.texto.fechapub = this.texto.fechapub?.trim() || null;
    this.mensaje = '';
    this.mensajeConfirmar = this.editando
      ? '\u00bfDesea modificar los datos del texto?'
      : '\u00bfDesea guardar los datos del texto?';
    this.mostrarConfirmar = true;
  }

  private validacion(mensaje: string): void {
    this.mensaje = mensaje;
  }

  cancelarConfirmacion(): void {
    this.mostrarConfirmar = false;
    this.estadoPendiente = null;
  }

  aceptarConfirmacion(): void {
    this.mostrarConfirmar = false;
    if (this.estadoPendiente) {
      const { texto, estado } = this.estadoPendiente;
      this.estadoPendiente = null;
      this.enviarCambioEstado(texto, estado);
      return;
    }
    this.enviarTexto();
  }

  private enviarTexto(): void {
    if (this.editando && this.codtEditar !== null) {
      this.textosService.editar(this.codtEditar, this.texto, this.archivo ?? undefined).subscribe({
        next: () => {
          this.cerrarFormulario();
          this.listarTextos();
        },
        error: error => console.error('Error devuelto por el backend al modificar el texto:', error)
      });
    } else {
      this.textosService.registrar(this.texto, this.archivo ?? undefined).subscribe({
        next: () => {
          this.cerrarFormulario();
          this.listarTextos();
        },
        error: error => console.error('Error devuelto por el backend al registrar el texto:', error)
      });
    }
  }
  editarTexto(codt: number): void {
    this.textosService.buscar(codt).subscribe({
      next: (datos: any) => {
        this.texto = {
          titulo: datos.titulo,
          resumen: datos.resumen,
          isbn: datos.isbn,
          edicion: datos.edicion,
          fechapub: datos.fechapub,
          coda: datos.coda,
          code: datos.code,
          codtipo: datos.codtipo,
          autores: datos.autores ?? []
        };

        this.autoresSeleccionados = this.texto.autores.length
          ? [...this.texto.autores]
          : [null];

        this.codtEditar = codt;
        this.editando = true;
        this.archivo = null;
        this.nombreArchivo = datos.docum ?? '';
    this.mensaje = '';
        this.mostrarFormulario = true;
      },
      error: error => {
        console.error(error);
      }
    });
  }

  abrirVerTexto(texto: TextoFila): void {
    this.textoVer = texto;
    this.mostrarVerTexto = true;
  }

  cerrarVerTexto(): void {
    this.mostrarVerTexto = false;
    this.textoVer = null;
  }

  imprimirTexto(): void {
    window.print();
  }
  cambiarEstadoTexto(texto: TextoFila): void {
    const estado = texto.estado === 1 ? 0 : 1;
    const accion = estado === 1 ? 'habilitar' : 'dar de baja';
    this.estadoPendiente = { texto, estado };
    this.mensajeConfirmar = estado === 1
      ? `\u00bfDesea habilitar el texto "${texto.titulo}"?`
      : `\u00bfDesea dar de baja el texto "${texto.titulo}"?`;
    this.mostrarConfirmar = true;
  }

  private enviarCambioEstado(texto: TextoFila, estado: number): void {
    this.textosService.cambiarEstado(texto.codt, estado).subscribe({
      next: () => this.listarTextos(),
      error: error => console.error('Error devuelto por el backend al cambiar el estado del texto:', error)
    });
  }

  cerrarFormulario(): void {
    this.mostrarConfirmar = false;
    this.estadoPendiente = null;
    this.mostrarFormulario = false;
    this.texto = this.textoVacio();
    this.autoresSeleccionados = [null];
    this.archivo = null;
    this.nombreArchivo = '';
    this.codtEditar = null;
    this.editando = false;
    this.mensaje = '';
  }
}








