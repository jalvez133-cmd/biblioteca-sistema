import { filasPorPagina } from '../../../core/utils/filas-por-pagina';
import { Component, HostListener, inject, OnInit, signal } from '@angular/core';
import { Persona, PersonaDetalle, PersonaNueva, PersonasService } from '../../../core/services/personas.service';
import { UsuariosService } from '../../../core/services/usuarios.service';
import { PerfilService } from '../../../core/services/perfil.service';
import { mensajeDeError } from '../../../core/utils/mensaje-error';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule
} from '@angular/forms';

declare const bootstrap: any;

@Component({
  selector: 'app-gestion-usuarios',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './gestion-usuarios.html',
  styleUrl: './gestion-usuarios.css'
})
export class GestionUsuariosComponent implements OnInit {

  private readonly apiService = inject(PersonasService);
  private readonly usuariosService = inject(UsuariosService);
  protected readonly perfilService = inject(PerfilService);

  protected listaPersonas = signal<Persona[]>([]);
  protected listaFiltrada = signal<Persona[]>([]);
  get listaPagina(): Persona[] {
    const cantidad = this.porPagina;
    const inicio = (this.paginaActual - 1) * cantidad;
    return this.listaFiltrada().slice(inicio, inicio + cantidad);
  }

  get paginas(): number[] {
    const total = Math.ceil(this.listaFiltrada().length / this.porPagina) || 1;
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  protected telefonos = signal<string[]>(['']);
  protected errorPersona = signal('');

  protected nombreFoto = signal('');
  private archivoFoto: File | null = null;
  protected conUsuario = signal<Set<number>>(new Set());
  protected accesoModo = signal<'asignar' | 'modificar'>('asignar');
  protected accesoPersona = signal('');
  protected errorAcceso = signal('');
  protected personaVisualizar = signal<PersonaDetalle | null>(null);

  personaForm: FormGroup;
  accesoForm: FormGroup;

  paginaActual = 1;
  get porPagina(): number { return filasPorPagina(15); }
  textoFiltro = '';
  estadoFiltro = 'activos';
  tipoFiltro = '';

  private modalOrigen = '';
  private codperEditando = 0;
  private codperSeleccionado = 0;
  private codperAcceso = 0;

  constructor() {
    this.personaForm = new FormGroup({
      cedula: new FormControl(''),
      nombre: new FormControl(''),
      ap: new FormControl(''),
      am: new FormControl(''),
      genero: new FormControl(''),
      tipoper: new FormControl(''),
      foto: new FormControl('')
    });

    this.accesoForm = new FormGroup({
      login: new FormControl(''),
      passwd: new FormControl(''),
      repetir: new FormControl('')
    });
  }

  ngOnInit(): void {
    this.cargarPersonas();
    this.cargarUsuariosAsignados();
  }

  cargarPersonas(): void {
    this.apiService.getPersonas().subscribe({
      next: (datos: Persona[]) => {
        this.listaPersonas.set(datos);
        this.aplicarFiltros();
      },
      error: (err) => {
        console.error('Error al cargar personas:', err);
      }
    });
  }

  cargarUsuariosAsignados(): void {
    this.usuariosService.getPersonasConUsuario().subscribe({
      next: (codigos) => this.conUsuario.set(new Set(codigos)),
      error: (err) => console.error('Error al cargar usuarios:', err)
    });
  }

  buscar(texto: string): void {
    this.textoFiltro = texto;
    this.aplicarFiltros();
  }

  cambiarEstado(estado: string): void {
    this.estadoFiltro = estado;
    this.aplicarFiltros();
  }

  cambiarTipo(tipo: string): void {
    this.tipoFiltro = tipo;
    this.aplicarFiltros();
  }

  aplicarFiltros(): void {
    let lista = this.listaPersonas();

    if (this.estadoFiltro === 'activos') {
      lista = lista.filter(p => p.estado === 1);
    } else if (this.estadoFiltro === 'bajas') {
      lista = lista.filter(p => p.estado === 0);
    }

    const texto = this.textoFiltro.trim().toLowerCase();

    if (texto) {
      lista = lista.filter(p =>
        `${p.nombre} ${p.ap} ${p.am ?? ''}`
          .toLowerCase()
          .includes(texto)
      );
    }

    if (this.tipoFiltro) {
      lista = lista.filter(p => p.tipoper === this.tipoFiltro);
    }

    this.listaFiltrada.set(lista);
    this.irAPagina(1);
  }



  irAPagina(n: number): void {
    const total = Math.ceil(this.listaFiltrada().length / this.porPagina) || 1;
    this.paginaActual = Math.min(Math.max(1, n), total);
  }

  @HostListener('window:resize')
  ajustarPaginaAlCambiarPantalla(): void {
    this.irAPagina(this.paginaActual);
  }

  abrirModal(id: string): void {
    const elemento = document.getElementById(id);

    if (elemento) {
      bootstrap.Modal.getOrCreateInstance(elemento).show();
    }
  }

  cerrarModal(id: string): void {
    const elemento = document.getElementById(id);

    if (elemento) {
      (document.activeElement as HTMLElement | null)?.blur();
      bootstrap.Modal.getOrCreateInstance(elemento).hide();
    }
  }

  cambiarModal(idCerrar: string, idAbrir: string): void {
    const elemento = document.getElementById(idCerrar);

    if (elemento) {
      elemento.addEventListener(
        'hidden.bs.modal',
        () => this.abrirModal(idAbrir),
        { once: true }
      );

      this.cerrarModal(idCerrar);
    }
  }

  pedirConfirmacion(origen: string): void {
    this.modalOrigen = origen;
    console.log(`Solicitando confirmación desde: ${origen}`);
    this.cambiarModal(origen, 'modalConfirmar');
  }

  cancelarConfirmacion(): void {
    if (this.modalOrigen) {
      this.cambiarModal('modalConfirmar', this.modalOrigen);
    } else {
      this.cerrarModal('modalConfirmar');
    }
  }


  aceptarConfirmacion(): void {
    if (this.modalOrigen === 'modalPersona') {
      const persona = this.armarPersona();

      console.log('Enviando persona al servidor:', persona);

      this.apiService.crearPersona(persona).subscribe({
        next: (respuesta: any) => {
          console.log('Persona guardada correctamente:', respuesta);

          this.subirFoto(respuesta?.codper, () => this.terminarPersona('modalPersona'));
        },
        error: (err) => {
          console.error('Error al guardar persona:', err);

          this.errorPersona.set(mensajeDeError(err, 'No se pudo guardar la persona.'));

          this.cerrarModal('modalConfirmar');
        }
      });

      return;
    }
    if (this.modalOrigen === 'modalModificar') {
      this.apiService.modificarPersona(this.codperEditando, this.armarPersona()).subscribe({
        next: (respuesta) => {
          console.log('Persona modificada correctamente:', respuesta);
          this.subirFoto(this.codperEditando, () => this.terminarPersona('modalModificar'));
        },
        error: (err) => {
          console.error('Error al modificar persona:', err);

          this.errorPersona.set(mensajeDeError(err, 'No se pudo modificar la persona.'));

          this.cerrarModal('modalConfirmar');
        }
      });

      return;
    }
    if (this.modalOrigen === 'modalAcceso') {
      const f = this.accesoForm.getRawValue();

      const peticion = this.accesoModo() === 'asignar'
        ? this.usuariosService.asignarUsuario({
            codper: this.codperAcceso,
            login: f.login.trim(),
            passwd: f.passwd
          })
        : this.usuariosService.cambiarPassword(this.codperAcceso, f.passwd);

      peticion.subscribe({
        next: (respuesta) => {
          console.log('Datos de acceso guardados:', respuesta);

          this.cerrarModal('modalConfirmar');
          this.limpiarAcceso();
          this.cargarUsuariosAsignados();
        },
        error: (err) => {
          console.error('Error al guardar datos de acceso:', err);

          this.errorAcceso.set(mensajeDeError(err, 'No se pudieron guardar los datos de acceso.'));
          this.cambiarModal('modalConfirmar', 'modalAcceso');
        }
      });

      return;
    }

    this.cerrarModal('modalConfirmar');
  }
  private terminarPersona(modalPersona: string): void {
    this.cerrarModal('modalConfirmar');
    this.cerrarModal(modalPersona);

    this.limpiarPersona();
    this.cargarPersonas();
  }
  elegirFoto(archivos: FileList | null): void {
    const archivo = archivos?.item(0);
    if (!archivo) {
      return;
    }

    if (!archivo.type.startsWith('image/')) {
      this.errorPersona.set('El archivo debe ser una imagen.');
      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      this.errorPersona.set('La imagen no debe superar los 5 MB.');
      return;
    }

    this.archivoFoto = archivo;
    this.nombreFoto.set(archivo.name);
    this.errorPersona.set('');
  }
  private subirFoto(codper: number | undefined, despues: () => void): void {
    if (!this.archivoFoto || !codper) {
      despues();
      return;
    }

    this.perfilService.cambiarFotoPersona(codper, this.archivoFoto).subscribe({
      next: () => despues(),
      error: (err) => {
        console.error('Error al subir la foto:', err);
        this.errorPersona.set(mensajeDeError(err, 'No se pudo actualizar la foto.'));
        this.cerrarModal('modalConfirmar');
      }
    });
  }
  agregarTelefono(): void {
    this.telefonos.update(lista => [...lista, '']);
  }

  cambiarTelefono(i: number, valor: string): void {
    this.telefonos.update(lista =>
      lista.map((telefono, indice) =>
        indice === i ? valor : telefono
      )
    );
  }

  quitarTelefono(i: number): void {
    this.telefonos.update(lista =>
      lista.filter((_, indice) => indice !== i)
    );

    if (this.telefonos().length === 0) {
      this.telefonos.set(['']);
    }
  }

  private validarPersona(): boolean {
    const f = this.personaForm.getRawValue();
    const error = (mensaje: string) => {
      this.errorPersona.set(mensaje);
      return false;
    };
    const nombre = String(f.nombre ?? '').trim();
    const ci = String(f.cedula ?? '').trim();
    const foto = String(f.foto ?? '').trim();

    if (!nombre) return error('El nombre es obligatorio.');
    if (nombre.length > 60) return error('El nombre no puede superar 60 caracteres.');
    if (String(f.ap ?? '').trim().length > 40) return error('El apellido paterno no puede superar 40 caracteres.');
    if (String(f.am ?? '').trim().length > 40) return error('El apellido materno no puede superar 40 caracteres.');
    if (!ci) return error('La c\u00e9dula es obligatoria.');
    if (!/^\d+$/.test(ci) || Number(ci) <= 0 || Number(ci) > 2147483647) {
      return error('La c\u00e9dula debe ser un entero positivo v\u00e1lido.');
    }
    if (!['M', 'F'].includes(f.genero)) return error('Seleccione g\u00e9nero M o F.');
    if (!['A', 'P'].includes(f.tipoper)) return error('Seleccione tipo Administrativo o P\u00fablico.');
    if (foto.length > 40) return error('El nombre de la fotograf\u00eda no puede superar 40 caracteres.');

    const telefonos = this.telefonos().map(numero => numero.trim());
    const llenos = telefonos.filter(Boolean);
    if (llenos.length > 0 && llenos.length !== telefonos.length) {
      return error('Quite las filas de tel\u00e9fono vac\u00edas o compl\u00e9telas.');
    }
    if (llenos.some(numero => numero.length > 20)) {
      return error('Cada tel\u00e9fono puede tener como m\u00e1ximo 20 caracteres.');
    }
    if (new Set(llenos).size !== llenos.length) {
      return error('No se permiten tel\u00e9fonos duplicados.');
    }
    return true;
  }
  guardarPersona(): void {
    const f = this.personaForm.getRawValue();

    if (!this.validarPersona()) return;

    this.errorPersona.set('');
    this.pedirConfirmacion('modalPersona');
  }

  abrirModificar(p: Persona): void {
    if (p.estado === 0) return;
    this.apiService.getPersona(p.codper).subscribe({
      next: (d) => {
        this.codperEditando = d.codper;

        this.personaForm.patchValue({
          cedula: d.cedula ?? '',
          nombre: d.nombre,
          ap: d.ap,
          am: d.am ?? '',
          genero: d.genero,
          tipoper: d.tipoper,
          foto: d.foto ?? ''
        });

        this.archivoFoto = null;
        this.nombreFoto.set(d.foto ?? '');
        this.telefonos.set(d.telefonos.length > 0 ? d.telefonos : ['']);
        this.errorPersona.set('');

        this.abrirModal('modalModificar');
      },
      error: (err) => console.error('Error al cargar la persona:', err)
    });
  }

  guardarModificacion(): void {
    const f = this.personaForm.getRawValue();

    if (!this.validarPersona()) return;

    this.errorPersona.set('');
    this.pedirConfirmacion('modalModificar');
  }

  abrirVisualizar(persona: Persona): void {
    this.personaVisualizar.set(null);
    this.apiService.getPersona(persona.codper).subscribe({
      next: detalle => {
        this.personaVisualizar.set(detalle);
        this.abrirModal('modalVerPersona');
      },
      error: err => console.log('Error al cargar ficha de persona:', err)
    });
  }

  imprimirFicha(): void {
    window.print();
  }

  estadoFicha(): string {
    const persona = this.personaVisualizar();
    return this.listaPersonas().find(p => p.codper === persona?.codper)?.estado === 1 ? 'Activo' : 'Baja';
  }

  accesoFicha(): string {
    const persona = this.personaVisualizar();
    return persona && this.conUsuario().has(persona.codper) ? 'Tiene usuario asignado' : 'Sin usuario asignado';
  }
  fotoFicha(): string {
    const foto = this.personaVisualizar()?.foto;
    return foto ? this.perfilService.urlFoto(foto) : 'circle.png';
  }
  abrirEliminar(p: Persona): void {
    if (p.estado === 0) return;
    this.codperSeleccionado = p.codper;
    this.abrirModal('modalEliminar');
  }

  abrirHabilitar(p: Persona): void {
    if (p.estado === 1) return;
    this.codperSeleccionado = p.codper;
    this.abrirModal('modalHabilitar');
  }

  cambiarEstadoPersona(nuevoEstado: number, idModal: string): void {
    this.apiService.cambiarEstado(this.codperSeleccionado, nuevoEstado).subscribe({
      next: () => {
        this.cerrarModal(idModal);
        this.codperSeleccionado = 0;
        this.cargarPersonas();
      },
      error: (err) => console.error('Error al cambiar el estado:', err)
    });
  }


  abrirAcceso(p: Persona): void {
    this.codperAcceso = p.codper;
    this.accesoPersona.set(
      `${p.ap} ${p.am ?? ''} ${p.nombre}`.replace(/\s+/g, ' ').trim()
    );
    this.errorAcceso.set('');
    this.accesoForm.reset({ login: '', passwd: '', repetir: '' });

    if (this.conUsuario().has(p.codper)) {
      this.usuariosService.getUsuarioDePersona(p.codper).subscribe({
        next: (r) => {
          this.accesoModo.set('modificar');
          this.accesoForm.patchValue({ login: r.login });
          this.abrirModal('modalAcceso');
        },
        error: (err) => console.error('Error al cargar el usuario:', err)
      });
    } else {
      this.accesoModo.set('asignar');
      this.abrirModal('modalAcceso');
    }
  }
  get passwordsCoinciden(): boolean {
    const f = this.accesoForm.getRawValue();
    return !!f.passwd && f.passwd === f.repetir;
  }

  get accesoValido(): boolean {
    const f = this.accesoForm.getRawValue();
    const loginValido = this.accesoModo() === 'modificar'
      || (!!f.login?.trim() && f.login.trim().length <= 15 && !/\s/.test(f.login.trim()));
    return loginValido && this.passwordsCoinciden;
  }
  guardarAcceso(): void {
    const f = this.accesoForm.getRawValue();

    if (this.accesoModo() === 'asignar' && !f.login?.trim()) {
      this.errorAcceso.set('Ingrese el nombre de usuario.');
      return;
    }

    if (this.accesoModo() === 'asignar' && (f.login.trim().length > 15 || /\s/.test(f.login.trim()))) {
      this.errorAcceso.set('El usuario admite hasta 15 caracteres y no puede contener espacios.');
      return;
    }

    if (!f.passwd) {
      this.errorAcceso.set('Ingrese el password.');
      return;
    }

    if (f.passwd !== f.repetir) {
      this.errorAcceso.set('Los passwords no coinciden.');
      return;
    }

    this.errorAcceso.set('');
    this.pedirConfirmacion('modalAcceso');
  }

  limpiarAcceso(): void {
    this.accesoForm.reset({ login: '', passwd: '', repetir: '' });
    this.errorAcceso.set('');
    this.codperAcceso = 0;
  }
  armarPersona(): PersonaNueva {
    const f = this.personaForm.getRawValue();

    return {
      cedula: f.cedula?.trim() || '',
      nombre: f.nombre.trim(),
      ap: f.ap.trim(),
      am: f.am?.trim() || null,
      genero: f.genero,
      tipoper: f.tipoper,
      foto: f.foto?.trim() || null,
      telefonos: this.telefonos().map(t => t.trim()).filter(t => t !== '')
    };
  }

  limpiarPersona(): void {
    this.personaForm.reset({
      cedula: '',
      nombre: '',
      ap: '',
      am: '',
      genero: '',
      tipoper: '',
      foto: ''
    });

    this.archivoFoto = null;
    this.nombreFoto.set('');
    this.telefonos.set(['']);
    this.errorPersona.set('');
    this.codperEditando = 0;
  }
}


