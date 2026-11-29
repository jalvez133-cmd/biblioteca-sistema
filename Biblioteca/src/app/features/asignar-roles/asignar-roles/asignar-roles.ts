
import { filasPorPagina } from '../../../core/utils/filas-por-pagina';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import {
  AsignacionesService,
  ItemAsignable,
  UsuarioLista
} from '../../../core/services/asignaciones.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-asignar-roles',
  imports: [FormsModule],
  templateUrl: './asignar-roles.html',
  styleUrl: './asignar-roles.css'
})
export class AsignarRolesComponent implements OnInit {

  get porPagina(): number { return filasPorPagina(10); }
  procesando = new Set<number>();

  
  usuarios: UsuarioLista[] = [];
  filtroUsuario = '';
  paginaUsuario = 1;
  usuarioSeleccionado: UsuarioLista | null = null;

  
  roles: ItemAsignable[] = [];
  filtroRol = '';
  modo = 'todos';
  paginaRol = 1;

  private readonly asignacionesService = inject(AsignacionesService);
  private readonly authService = inject(AuthService);

  ngOnInit() {
    this.cargarUsuarios();
  }

  
  cargarUsuarios() {
    this.asignacionesService
      .getUsuarios(this.filtroUsuario)
      .subscribe(datos => {
        this.usuarios = datos;
        this.paginaUsuario = 1;
      });
  }

  seleccionarUsuario(usuario: UsuarioLista) {
    this.usuarioSeleccionado = usuario;
    this.cargarRoles(true);
  }
  actualizarSesion() {
  const sesion = this.authService.getCurrentSession();

  if (sesion && this.usuarioSeleccionado?.login === sesion.username) {
    this.authService.roles.set([]);

    this.asignacionesService
      .getRolesDeUsuario(sesion.username, '', 'si')
      .subscribe(datos => {
        const roles = datos.map(rol => rol.nombre);

        this.authService.roles.set(roles);

        const rolActual = this.authService.rolActual();

        if (!roles.includes(rolActual)) {
          this.authService.rolActual.set(roles[0] ?? '');
        }

        this.authService.cargarMenusPorUsuario(sesion.username);
      });
  }
}

  get totalPaginasUsuario(): number {
    return Math.max(1, Math.ceil(this.usuarios.length / this.porPagina));
  }

  get paginasUsuario(): number[] {
    const lista: number[] = [];

    for (let i = 1; i <= this.totalPaginasUsuario; i++) {
      lista.push(i);
    }

    return lista;
  }

  get usuariosPagina(): UsuarioLista[] {
    const inicio = (this.paginaUsuario - 1) * this.porPagina;
    return this.usuarios.slice(inicio, inicio + this.porPagina);
  }

  irPaginaUsuario(n: number) {
    if (n >= 1 && n <= this.totalPaginasUsuario) {
      this.paginaUsuario = n;
    }
  }

  
  cargarRoles(reiniciarPagina: boolean) {
    if (!this.usuarioSeleccionado) {
      this.roles = [];
      return;
    }

    this.asignacionesService
      .getRolesDeUsuario(
        this.usuarioSeleccionado.login,
        this.filtroRol,
        this.modo
      )
      .subscribe(datos => {
        this.roles = datos;

        if (reiniciarPagina) {
          this.paginaRol = 1;
        } else if (this.paginaRol > this.totalPaginasRol) {
          this.paginaRol = this.totalPaginasRol;
        }
      });
  }

alternar(rol: ItemAsignable) {
    if (!this.usuarioSeleccionado || this.procesando.has(rol.id)) return;
    const login = this.usuarioSeleccionado.login;
    const peticion = rol.asignado
      ? this.asignacionesService.quitarRol(login, rol.id)
      : this.asignacionesService.asignarRol(login, rol.id);
    this.procesando.add(rol.id);
    peticion.pipe(finalize(() => this.procesando.delete(rol.id)))
      .subscribe({ next: () => { this.cargarRoles(false); this.actualizarSesion(); }, error: () => this.cargarRoles(false) });
  }
  get totalPaginasRol(): number {
    return Math.max(1, Math.ceil(this.roles.length / this.porPagina));
  }

  get paginasRol(): number[] {
    const lista: number[] = [];

    for (let i = 1; i <= this.totalPaginasRol; i++) {
      lista.push(i);
    }

    return lista;
  }

  get rolesPagina(): ItemAsignable[] {
    const inicio = (this.paginaRol - 1) * this.porPagina;
    return this.roles.slice(inicio, inicio + this.porPagina);
  }

  irPaginaRol(n: number) {
    if (n >= 1 && n <= this.totalPaginasRol) {
      this.paginaRol = n;
    }
  }
}




