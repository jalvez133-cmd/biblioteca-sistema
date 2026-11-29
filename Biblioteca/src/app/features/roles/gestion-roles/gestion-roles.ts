import { filasPorPagina } from '../../../core/utils/filas-por-pagina';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Rol, RolesService } from '../../../core/services/roles.service';

@Component({
  selector: 'app-gestion-roles',
  imports: [FormsModule],
  templateUrl: './gestion-roles.html',
  styleUrl: './gestion-roles.css'
})
export class GestionRolesComponent implements OnInit {

  roles: Rol[] = [];
  filtro = '';
  estado = 1;          

  paginaActual = 1;
  get porPagina(): number { return filasPorPagina(15); }

  
  mostrarModal = false;
  esNuevo = true;
  rolEditar: Rol = { nombre: '', estado: 1 };

  
  mostrarConfirmar = false;
  aviso = '';
  mensajeError = '';
  mensajeConfirmar = '';
  accionConfirmar = '';
  rolSeleccionado: Rol | null = null;

  private readonly rolesService = inject(RolesService);

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.rolesService.getRoles(this.filtro, this.estado).subscribe(datos => {
      this.roles = datos;
      this.paginaActual = 1;
    });
  }

  
  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.roles.length / this.porPagina));
  }

  get paginas(): number[] {
    const lista: number[] = [];
    for (let i = 1; i <= this.totalPaginas; i++) {
      lista.push(i);
    }
    return lista;
  }

  get rolesPagina(): Rol[] {
    const inicio = (this.paginaActual - 1) * this.porPagina;
    return this.roles.slice(inicio, inicio + this.porPagina);
  }

  irPagina(n: number) {
    if (n >= 1 && n <= this.totalPaginas) {
      this.paginaActual = n;
    }
  }

  
  abrirNuevo() {
    this.mensajeError = '';
    this.esNuevo = true;
    this.rolEditar = { nombre: '', estado: 1 };
    this.mostrarModal = true;
  }

  abrirEditar(rol: Rol) {
    this.mensajeError = '';
    this.esNuevo = false;
    this.rolEditar = { codr: rol.codr, nombre: rol.nombre, estado: rol.estado };
    this.mostrarModal = true;
  }

  cerrarModal() {
    this.mostrarModal = false;
  }

  pedirGuardar() {
    const nombre = this.rolEditar.nombre?.trim() ?? '';
    if (!nombre) { this.mensajeError = 'El nombre del rol es obligatorio.'; return; }
    if (nombre.length > 40) { this.mensajeError = 'El nombre del rol no puede superar 40 caracteres.'; return; }
    this.rolesService.getRoles('', -1).subscribe({
      next: existentes => {
        const repetido = existentes.some(r => r.codr !== this.rolEditar.codr && r.nombre.trim().toLocaleLowerCase() === nombre.toLocaleLowerCase());
        if (repetido) { this.mensajeError = 'Ya existe un rol con ese nombre.'; return; }
        this.rolEditar.nombre = nombre;
        this.accionConfirmar = 'guardar';
        this.mensajeConfirmar = this.esNuevo ? '\u00bfDesea guardar los datos del rol?' : '\u00bfDesea modificar los datos del rol?';
        this.mostrarConfirmar = true;
      },
      error: () => {}
    });
  }

  
  pedirBaja(rol: Rol) {
    this.rolSeleccionado = rol;
    this.accionConfirmar = 'baja';
    this.mensajeConfirmar = '¿Seguro de eliminar datos del rol "' + rol.nombre + '"?';
    this.mostrarConfirmar = true;
  }

  pedirHabilitar(rol: Rol) {
    this.rolSeleccionado = rol;
    this.accionConfirmar = 'habilitar';
    this.mensajeConfirmar = '¿Seguro de habilitar datos del rol "' + rol.nombre + '"?';
    this.mostrarConfirmar = true;
  }

  
  aceptar() {
    if (this.accionConfirmar === 'guardar') {
      if (this.esNuevo) {
        this.rolesService.crearRol(this.rolEditar).subscribe({ next: () => this.terminar(), error: err => this.falla(err, 'No se pudo completar la operación.') });
      } else {
        this.rolesService.modificarRol(this.rolEditar).subscribe({ next: () => this.terminar(), error: err => this.falla(err, 'No se pudo completar la operación.') });
      }
    } else if (this.accionConfirmar === 'baja' && this.rolSeleccionado) {
      this.rolesService.darDeBajaRol(this.rolSeleccionado.codr!).subscribe({ next: () => this.terminar(), error: err => this.falla(err, 'No se pudo completar la operación.') });
    } else if (this.accionConfirmar === 'habilitar' && this.rolSeleccionado) {
      this.rolesService.habilitarRol(this.rolSeleccionado.codr!).subscribe({ next: () => this.terminar(), error: err => this.falla(err, 'No se pudo completar la operación.') });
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

