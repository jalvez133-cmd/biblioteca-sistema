
import { filasPorPagina } from '../../../core/utils/filas-por-pagina';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  Persona,
  PersonaNueva,
  PersonaDetalle,
  PersonasService,
  ErrorResponse
} from '../../../core/services/personas.service';

@Component({
  selector: 'app-personas',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './personas.html',
  styleUrl: './personas.css'
})
export class PersonasComponent implements OnInit {

  listaPersonas: Persona[] = [];
  personasFiltradas: Persona[] = [];

  filtro = '';
  estado = 1;

  paginaActual = 1;
  get porPagina(): number { return filasPorPagina(10); }

  mostrarModal = false;
  esNueva = true;
  cargando = false;

  personaEditar: PersonaNueva = this.personaVacia();

  codperEditar = 0;
  telefonosTexto = '';
  mensajeError = '';
mostrarConfirmar = false;
  mensajeConfirmar = '';
  private accionPendiente: (() => void) | null = null;
  private readonly personasService = inject(PersonasService);

  ngOnInit(): void {
    this.cargar();
  }

  personaVacia(): PersonaNueva {
    return {
      cedula: '',
      nombre: '',
      ap: '',
      am: null,
      genero: '',
      tipoper: '',
      foto: null,
      telefonos: []
    };
  }

  cargar(): void {
    this.cargando = true;

    this.personasService.getPersonas().subscribe({
      next: (datos) => {
        this.listaPersonas = datos;
        this.filtrar();
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error al cargar personas:', err);
        this.mensajeError = 'No se pudieron cargar las personas.';
        this.cargando = false;
      }
    });
  }

filtrar(): void {
  const texto = this.filtro.trim().toLowerCase();

  this.personasFiltradas = this.listaPersonas.filter(persona => {
    const nombreCompleto =
      `${persona.codper} ${persona.nombre} ${persona.ap ?? ''} ${persona.am ?? ''}`.toLowerCase();

    const coincideTexto = nombreCompleto.includes(texto);

    const coincideEstado =
      Number(this.estado) === -1 ||
      persona.estado === Number(this.estado);

    return coincideTexto && coincideEstado;
  });

  this.paginaActual = 1;
}

  get totalPaginas(): number {
    return Math.max(
      1,
      Math.ceil(this.personasFiltradas.length / this.porPagina)
    );
  }

  get paginas(): number[] {
    return Array.from(
      { length: this.totalPaginas },
      (_, i) => i + 1
    );
  }

  get personasPagina(): Persona[] {
    const inicio = (this.paginaActual - 1) * this.porPagina;
    return this.personasFiltradas.slice(
      inicio,
      inicio + this.porPagina
    );
  }

  irPagina(numero: number): void {
    if (numero >= 1 && numero <= this.totalPaginas) {
      this.paginaActual = numero;
    }
  }

  abrirNueva(): void {
    this.esNueva = true;
    this.codperEditar = 0;
    this.personaEditar = this.personaVacia();
    this.telefonosTexto = '';
    this.mensajeError = '';
    this.mostrarModal = true;
  }

  abrirEditar(persona: Persona): void {
    this.cargando = true;
    this.mensajeError = '';

    this.personasService.getPersona(persona.codper).subscribe({
      next: (detalle: PersonaDetalle) => {
        this.esNueva = false;
        this.codperEditar = detalle.codper;

        this.personaEditar = {
          cedula: detalle.cedula ?? '',
          nombre: detalle.nombre ?? '',
          ap: detalle.ap ?? '',
          am: detalle.am ?? null,
          genero: detalle.genero ?? '',
          tipoper: detalle.tipoper ?? '',
          foto: detalle.foto ?? null,
          telefonos: detalle.telefonos ?? []
        };

        this.telefonosTexto =
          (detalle.telefonos ?? []).join('\n');

        this.mostrarModal = true;
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error al consultar persona:', err);
        this.mensajeError = 'No se pudo consultar el detalle de la persona.';
        this.cargando = false;
      }
    });
  }

  cerrarModal(): void {
    this.mostrarModal = false;
    this.mensajeError = '';
  }
  pedirConfirmacion(mensaje: string, accion: () => void): void {
    this.mensajeConfirmar = mensaje;
    this.accionPendiente = accion;
    this.mostrarConfirmar = true;
  }

  aceptarConfirmacion(): void {
    this.mostrarConfirmar = false;
    const accion = this.accionPendiente;
    this.accionPendiente = null;
    if (accion) {
      accion();
    }
  }

  cancelarConfirmacion(): void {
    this.mostrarConfirmar = false;
    this.accionPendiente = null;
  }

  
  private validarFormulario(): boolean {
    const errores: string[] = [];
    const nombre = this.personaEditar.nombre.trim();
    const ci = this.personaEditar.cedula.trim();
    const ap = (this.personaEditar.ap ?? '').trim();
    const am = (this.personaEditar.am ?? '').trim();
    const foto = (this.personaEditar.foto ?? '').trim();

    if (!nombre) errores.push('El nombre es obligatorio.');
    if (nombre.length > 60) errores.push('El nombre no puede superar 60 caracteres.');
    if (ap.length > 40) errores.push('El apellido paterno no puede superar 40 caracteres.');
    if (am.length > 40) errores.push('El apellido materno no puede superar 40 caracteres.');
    if (!ci) errores.push('La cédula es obligatoria.');
    else if (!/^\d+$/.test(ci) || Number(ci) <= 0 || Number(ci) > 2147483647) errores.push('La cédula debe ser un entero positivo válido.');
    if (!['M', 'F'].includes(this.personaEditar.genero)) errores.push('Seleccione género M o F.');
    if (!['A', 'P'].includes(this.personaEditar.tipoper)) errores.push('Seleccione tipo Administrativo o Público.');
    if (foto.length > 40) errores.push('El nombre de la fotografía no puede superar 40 caracteres.');

    const telefonos = this.telefonosTexto.split(/[\n,]+/).map(numero => numero.trim());
    const llenos = telefonos.filter(Boolean);
    if (llenos.length > 0 && llenos.length !== telefonos.length) errores.push('Quite las filas de teléfono vacías o complételas.');
    if (llenos.some(numero => numero.length > 20)) errores.push('Cada teléfono puede tener como máximo 20 caracteres.');
    if (new Set(llenos).size !== llenos.length) errores.push('No se permiten teléfonos duplicados.');

    this.mensajeError = errores.join(' ');
    return errores.length === 0;
  }

  pedirGuardar(): void {
    this.mensajeError = '';

    if (!this.validarFormulario()) return;

    this.pedirConfirmacion(
      this.esNueva
        ? '¿Desea guardar los datos de la persona?'
        : '¿Desea modificar los datos de la persona?',
      () => this.guardar()
    );
  }
guardar(): void {
  this.mensajeError = '';

  const datos: PersonaNueva = {
    ...this.personaEditar,
    nombre: this.personaEditar.nombre.trim(),
    ap: this.personaEditar.ap.trim(),
    am: this.personaEditar.am?.trim() || null,
    cedula: this.personaEditar.cedula.trim(),
    foto: this.personaEditar.foto?.trim() || null,
    telefonos: this.telefonosTexto
      .split(/[\n,]+/)
      .map(numero => numero.trim())
      .filter(numero => numero !== '')
  };

  const peticion = this.esNueva
    ? this.personasService.crearPersona(datos)
    : this.personasService.modificarPersona(
        this.codperEditar,
        datos
      );

  peticion.subscribe({
    next: () => {
      this.cerrarModal();
      this.cargar();
    },
    error: (err) => {
      console.error('Error al guardar persona:', err);

      const errorServidor = err.error as ErrorResponse;

      this.mensajeError = errorServidor?.message
        || 'No se pudo guardar la persona.';
    }
  });
}

  darDeBaja(persona: Persona): void {
    const nombre = `${persona.nombre} ${persona.ap ?? ''} ${persona.am ?? ''}`.trim();

    this.pedirConfirmacion(
      `¿Seguro de eliminar datos de ${nombre}?`,
      () => this.cambiarEstado(persona, 0)
    );
  }

  habilitar(persona: Persona): void {
    const nombre = `${persona.nombre} ${persona.ap ?? ''} ${persona.am ?? ''}`.trim();

    this.pedirConfirmacion(
      `¿Seguro de habilitar a ${nombre}?`,
      () => this.cambiarEstado(persona, 1)
    );
  }

  private cambiarEstado(persona: Persona, estado: number): void {
    this.personasService.cambiarEstado(persona.codper, estado).subscribe({
      next: () => this.cargar(),
      error: (err) => {
        console.error('Error al cambiar estado:', err);
        this.mensajeError = 'No se pudo cambiar el estado de la persona.';
      }
    });
  }
  soloNumerosCedula(event: Event): void {
  const input = event.target as HTMLInputElement;

  input.value = input.value.replace(/[^0-9]/g, '').slice(0, 10);

  this.personaEditar.cedula = input.value;
}
}


