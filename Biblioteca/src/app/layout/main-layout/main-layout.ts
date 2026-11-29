import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { LoginComponent } from '../../features/auth/login/login';
import { AuthService, Menu, Proceso } from '../../core/services/auth.service';
import { PerfilService } from '../../core/services/perfil.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    LoginComponent,
    FormsModule
  ],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css'
})
export class MainLayoutComponent {

  public authService = inject(AuthService);
  protected perfilService = inject(PerfilService);

  currentDate: string = this.getFormattedCurrentDate();
  selectedRole: string = '';

  isMenuOpen: boolean = true;

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  urlFotoUsuario(): string {
    return this.authService.isConnected() && this.perfilService.fotoActual()
      ? this.perfilService.urlFoto(this.perfilService.fotoActual())
      : 'circle.png';
  }

  procesosVisibles(menu: Menu): Proceso[] {
    let yaMostroDevoluciones = false;
    return menu.procesos.filter(proceso => {
      const nombre = String(proceso.nombre ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
      if (nombre !== 'devoluciones') return true;
      if (yaMostroDevoluciones) return false;
      yaMostroDevoluciones = true;
      return true;
    });
  }
  iconoMenu(nombre: string): string {
    const grupo = String(nombre ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    if (grupo.includes('biblioteca')) return '/menu-icons/biblioteca.svg';
    return this.iconoProceso(grupo);
  }
  iconoProceso(enlace: string): string {
    const ruta = String(enlace ?? '').toLowerCase().replace(/^\/+/, '');
    if (ruta.includes('asignar-procesos')) return '/menu-icons/asignar-procesos.svg';
    if (ruta.includes('asignar-menus')) return '/menu-icons/asignar-menus.svg';
    if (ruta.includes('asignar-roles')) return '/menu-icons/asignar-roles.svg';
    if (ruta.includes('anular-devoluciones')) return '/menu-icons/anular-devoluciones.svg';
    if (ruta.includes('devoluc')) return '/menu-icons/devoluciones.svg';
    if (ruta.includes('busqueda') || ruta.includes('publico')) return '/menu-icons/busqueda.svg';
    if (ruta.includes('usuario') || ruta.includes('personal') || ruta.includes('persona')) return '/menu-icons/usuarios.svg';
    if (ruta.includes('ejemplar')) return '/menu-icons/ejemplares.svg';
    if (ruta.includes('prestamo')) return '/menu-icons/prestamos.svg';
    if (ruta.includes('editorial')) return '/menu-icons/editoriales.svg';
    if (ruta.includes('autor')) return '/menu-icons/autores.svg';
    if (ruta.includes('area')) return '/menu-icons/areas.svg';
    if (ruta.includes('tipo')) return '/menu-icons/tipos.svg';
    if (ruta.includes('texto')) return '/menu-icons/textos.svg';
    if (ruta.includes('rol')) return '/menu-icons/roles.svg';
    if (ruta.includes('menu')) return '/menu-icons/menus.svg';
    if (ruta.includes('visor')) return '/menu-icons/visor.svg';
    return '/menu-icons/coleccion.svg';
  }
  nombreProceso(enlace: string, nombre: string): string {
    const ruta = String(enlace ?? '').toLowerCase().replace(/^\/+|\/+$/g, '');
    if (ruta === 'anular-devoluciones') return 'Anular Devoluciones';
    if (ruta === 'personal') return 'Personas';
    return nombre;
  }
  private getFormattedCurrentDate(): string {
    return new Date()
      .toLocaleDateString('es-ES', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
      .toUpperCase();
  }
}

