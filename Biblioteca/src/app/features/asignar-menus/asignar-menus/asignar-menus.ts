
import { filasPorPagina } from '../../../core/utils/filas-por-pagina';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { Rol, RolesService } from '../../../core/services/roles.service';
import { AsignacionesService, ItemAsignable } from '../../../core/services/asignaciones.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-asignar-menus',
  imports: [FormsModule],
  templateUrl: './asignar-menus.html',
  styleUrl: './asignar-menus.css'
})
export class AsignarMenusComponent implements OnInit {

  get porPagina(): number { return filasPorPagina(10); }
  procesando = new Set<number>();

  
  roles: Rol[] = [];
  filtroRol = '';
  paginaRol = 1;
  rolSeleccionado: Rol | null = null;

  
  menus: ItemAsignable[] = [];
  filtroMenu = '';
  modo = 'todos';
  paginaMenu = 1;

  private readonly rolesService = inject(RolesService);
  private readonly asignacionesService = inject(AsignacionesService);
private readonly authService = inject(AuthService);

  ngOnInit() {
    this.cargarRoles();
  }

  
  cargarRoles() {
    this.rolesService.getRoles(this.filtroRol, 1).subscribe(datos => {
      this.roles = datos;
      this.paginaRol = 1;
    });
  }

  seleccionarRol(rol: Rol) {
    this.rolSeleccionado = rol;
    this.cargarMenus(true);
  }
  actualizarMenusSesion() {
  const sesion = this.authService.getCurrentSession();

  if (sesion) {
    this.authService.cargarMenusPorUsuario(sesion.username);
  }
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

  get rolesPagina(): Rol[] {
    const inicio = (this.paginaRol - 1) * this.porPagina;
    return this.roles.slice(inicio, inicio + this.porPagina);
  }

  irPaginaRol(n: number) {
    if (n >= 1 && n <= this.totalPaginasRol) {
      this.paginaRol = n;
    }
  }

  
  cargarMenus(reiniciarPagina: boolean) {
    if (!this.rolSeleccionado) {
      this.menus = [];
      return;
    }

    this.asignacionesService
      .getMenusDeRol(this.rolSeleccionado.codr!, this.filtroMenu, this.modo)
      .subscribe(datos => {
        this.menus = datos;

        if (reiniciarPagina) {
          this.paginaMenu = 1;
        } else if (this.paginaMenu > this.totalPaginasMenu) {
          this.paginaMenu = this.totalPaginasMenu;
        }
      });
  }

alternar(menu: ItemAsignable) {
    if (!this.rolSeleccionado || this.procesando.has(menu.id)) return;
    const codr = this.rolSeleccionado.codr!;
    const peticion = menu.asignado
      ? this.asignacionesService.quitarMenu(codr, menu.id)
      : this.asignacionesService.asignarMenu(codr, menu.id);
    this.procesando.add(menu.id);
    peticion.pipe(finalize(() => this.procesando.delete(menu.id)))
      .subscribe({ next: () => { this.cargarMenus(false); this.actualizarMenusSesion(); }, error: () => this.cargarMenus(false) });
  }
  get totalPaginasMenu(): number {
    return Math.max(1, Math.ceil(this.menus.length / this.porPagina));
  }

  get paginasMenu(): number[] {
    const lista: number[] = [];
    for (let i = 1; i <= this.totalPaginasMenu; i++) {
      lista.push(i);
    }
    return lista;
  }

  get menusPagina(): ItemAsignable[] {
    const inicio = (this.paginaMenu - 1) * this.porPagina;
    return this.menus.slice(inicio, inicio + this.porPagina);
  }

  irPaginaMenu(n: number) {
    if (n >= 1 && n <= this.totalPaginasMenu) {
      this.paginaMenu = n;
    }
  }
}




