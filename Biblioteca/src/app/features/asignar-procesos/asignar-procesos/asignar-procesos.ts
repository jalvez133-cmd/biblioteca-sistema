import { filasPorPagina } from '../../../core/utils/filas-por-pagina';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { MenuDato, MenusService } from '../../../core/services/menus.service';
import { AsignacionesService, ItemAsignable } from '../../../core/services/asignaciones.service';

@Component({
  selector: 'app-asignar-procesos',
  imports: [FormsModule],
  templateUrl: './asignar-procesos.html',
  styleUrl: './asignar-procesos.css'
})
export class AsignarProcesosComponent implements OnInit {

  get porPagina(): number { return filasPorPagina(10); }
  procesando = new Set<number>();

  
  menus: MenuDato[] = [];
  filtroMenu = '';
  paginaMenu = 1;
  menuSeleccionado: MenuDato | null = null;

  
  procesos: ItemAsignable[] = [];
  filtroProceso = '';
  modo = 'todos';        
  paginaProceso = 1;

  private readonly menusService = inject(MenusService);
  private readonly asignacionesService = inject(AsignacionesService);

  ngOnInit() {
    this.cargarMenus();
  }

  
  cargarMenus() {
    this.menusService.getMenus(this.filtroMenu, 1).subscribe(datos => {
      this.menus = datos;
      this.paginaMenu = 1;
    });
  }

  seleccionarMenu(menu: MenuDato) {
    this.menuSeleccionado = menu;
    this.cargarProcesos(true);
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

  get menusPagina(): MenuDato[] {
    const inicio = (this.paginaMenu - 1) * this.porPagina;
    return this.menus.slice(inicio, inicio + this.porPagina);
  }

  irPaginaMenu(n: number) {
    if (n >= 1 && n <= this.totalPaginasMenu) {
      this.paginaMenu = n;
    }
  }

  
  cargarProcesos(reiniciarPagina: boolean) {
    if (!this.menuSeleccionado) {
      this.procesos = [];
      return;
    }
    this.asignacionesService
      .getProcesosDeMenu(this.menuSeleccionado.codm!, this.filtroProceso, this.modo)
      .subscribe(datos => {
        this.procesos = datos;
        if (reiniciarPagina) {
          this.paginaProceso = 1;
        } else if (this.paginaProceso > this.totalPaginasProceso) {
          this.paginaProceso = this.totalPaginasProceso;
        }
      });
  }

  
alternar(proceso: ItemAsignable) {
    if (!this.menuSeleccionado || this.procesando.has(proceso.id)) return;
    const codm = this.menuSeleccionado.codm!;
    const peticion = proceso.asignado
      ? this.asignacionesService.quitarProceso(codm, proceso.id)
      : this.asignacionesService.asignarProceso(codm, proceso.id);
    this.procesando.add(proceso.id);
    peticion.pipe(finalize(() => this.procesando.delete(proceso.id)))
      .subscribe({ next: () => this.cargarProcesos(false), error: () => this.cargarProcesos(false) });
  }
  get totalPaginasProceso(): number {
    return Math.max(1, Math.ceil(this.procesos.length / this.porPagina));
  }

  get paginasProceso(): number[] {
    const lista: number[] = [];
    for (let i = 1; i <= this.totalPaginasProceso; i++) {
      lista.push(i);
    }
    return lista;
  }

  get procesosPagina(): ItemAsignable[] {
    const inicio = (this.paginaProceso - 1) * this.porPagina;
    return this.procesos.slice(inicio, inicio + this.porPagina);
  }

  irPaginaProceso(n: number) {
    if (n >= 1 && n <= this.totalPaginasProceso) {
      this.paginaProceso = n;
    }
  }
}


