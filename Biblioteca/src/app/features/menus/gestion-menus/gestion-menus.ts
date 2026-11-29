import { filasPorPagina } from '../../../core/utils/filas-por-pagina';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MenuDato, MenusService } from '../../../core/services/menus.service';

@Component({
  selector: 'app-gestion-menus',
  imports: [FormsModule],
  templateUrl: './gestion-menus.html',
  styleUrl: './gestion-menus.css'
})
export class GestionMenusComponent implements OnInit {

  menus: MenuDato[] = [];
  filtro = '';
  estado = 1;          

  paginaActual = 1;
  get porPagina(): number { return filasPorPagina(10); }

  
  mostrarModal = false;
  esNuevo = true;
  menuEditar: MenuDato = { nombre: '', estado: 1 };

  
  mostrarConfirmar = false;
  aviso = '';
  mensajeError = '';
  mensajeConfirmar = '';
  accionConfirmar = '';
  menuSeleccionado: MenuDato | null = null;

  private readonly menusService = inject(MenusService);

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.menusService.getMenus(this.filtro, this.estado).subscribe(datos => {
      this.menus = datos;
      this.paginaActual = 1;
    });
  }

  
  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.menus.length / this.porPagina));
  }

  get paginas(): number[] {
    const lista: number[] = [];
    for (let i = 1; i <= this.totalPaginas; i++) {
      lista.push(i);
    }
    return lista;
  }

  get menusPagina(): MenuDato[] {
    const inicio = (this.paginaActual - 1) * this.porPagina;
    return this.menus.slice(inicio, inicio + this.porPagina);
  }

  irPagina(n: number) {
    if (n >= 1 && n <= this.totalPaginas) {
      this.paginaActual = n;
    }
  }

  
  abrirNuevo() {
    this.mensajeError = '';
    this.esNuevo = true;
    this.menuEditar = { nombre: '', estado: 1 };
    this.mostrarModal = true;
  }

  abrirEditar(menu: MenuDato) {
    this.mensajeError = '';
    this.esNuevo = false;
    this.menuEditar = { codm: menu.codm, nombre: menu.nombre, estado: menu.estado };
    this.mostrarModal = true;
  }

  cerrarModal() {
    this.mostrarModal = false;
  }

  pedirGuardar() {
    const nombre = this.menuEditar.nombre?.trim() ?? '';
    if (!nombre) { this.mensajeError = 'El nombre del men\u00fa es obligatorio.'; return; }
    if (nombre.length > 40) { this.mensajeError = 'El nombre del men\u00fa no puede superar 40 caracteres.'; return; }
    this.menusService.getMenus('', -1).subscribe({
      next: existentes => {
        const repetido = existentes.some(m => m.codm !== this.menuEditar.codm && m.nombre.trim().toLocaleLowerCase() === nombre.toLocaleLowerCase());
        if (repetido) { this.mensajeError = 'Ya existe un men\u00fa con ese nombre.'; return; }
        this.menuEditar.nombre = nombre;
        this.accionConfirmar = 'guardar';
        this.mensajeConfirmar = this.esNuevo ? '\u00bfDesea guardar los datos del men\u00fa?' : '\u00bfDesea modificar los datos del men\u00fa?';
        this.mostrarConfirmar = true;
      },
      error: () => {}
    });
  }

  
  pedirBaja(menu: MenuDato) {
    this.menuSeleccionado = menu;
    this.accionConfirmar = 'baja';
    this.mensajeConfirmar = '¿Seguro de eliminar datos del menú "' + menu.nombre + '"?';
    this.mostrarConfirmar = true;
  }

  pedirHabilitar(menu: MenuDato) {
    this.menuSeleccionado = menu;
    this.accionConfirmar = 'habilitar';
    this.mensajeConfirmar = '¿Seguro de habilitar datos del menú "' + menu.nombre + '"?';
    this.mostrarConfirmar = true;
  }

  
  aceptar() {
    if (this.accionConfirmar === 'guardar') {
      if (this.esNuevo) {
        this.menusService.crearMenu(this.menuEditar).subscribe({ next: () => this.terminar(), error: err => this.falla(err, 'No se pudo completar la operación.') });
      } else {
        this.menusService.modificarMenu(this.menuEditar).subscribe({ next: () => this.terminar(), error: err => this.falla(err, 'No se pudo completar la operación.') });
      }
    } else if (this.accionConfirmar === 'baja' && this.menuSeleccionado) {
      this.menusService.darDeBajaMenu(this.menuSeleccionado.codm!).subscribe({ next: () => this.terminar(), error: err => this.falla(err, 'No se pudo completar la operación.') });
    } else if (this.accionConfirmar === 'habilitar' && this.menuSeleccionado) {
      this.menusService.habilitarMenu(this.menuSeleccionado.codm!).subscribe({ next: () => this.terminar(), error: err => this.falla(err, 'No se pudo completar la operación.') });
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

