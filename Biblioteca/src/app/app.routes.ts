
import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout';
import { GestionUsuariosComponent } from './features/usuarios/gestion-usuarios/gestion-usuarios';
import { PersonasComponent } from './features/personas/personas-list/personas';
import { GestionAreasComponent } from './features/Areas/gestion-areas/gestion-areas';
import { GestionEditorialesComponent } from './features/editoriales/gestion-editoriales/gestion-editoriales';
import { GestionTiposComponent } from './features/tipos/gestion-tipos/gestion-tipos';
import { GestionAutoresComponent } from './features/autores/gestion-autores/gestion-autores';
import { GestionRolesComponent } from './features/roles/gestion-roles/gestion-roles';
import { GestionMenusComponent } from './features/menus/gestion-menus/gestion-menus';
import { AsignarProcesosComponent } from './features/asignar-procesos/asignar-procesos/asignar-procesos';
import { AsignarMenusComponent } from './features/asignar-menus/asignar-menus/asignar-menus';
import { AsignarRolesComponent } from './features/asignar-roles/asignar-roles/asignar-roles';
import { GestionTextosComponent } from './features/textos/gestion-textos/gestion-textos';
import { GestionEjemplaresComponent } from './features/ejemplares/gestion-ejemplares/gestion-ejemplares';
import { GestionPrestamosComponent } from './features/prestamos/gestion-prestamos/gestion-prestamos';
import { GestionDevolucionesComponent } from './features/devoluciones/gestion-devoluciones/gestion-devoluciones';
import { AnularDevolucionesComponent } from './features/anular-devoluciones/anular-devoluciones/anular-devoluciones';
import { BusquedaPublicaComponent } from './features/busqueda-publica/busqueda-publica/busqueda-publica';
import { CalendarioComponent } from './features/calendario/calendario';
import { VisorEjemplarComponent } from './features/visor-ejemplar/visor-ejemplar/visor-ejemplar';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      { path: 'usuarios', component: GestionUsuariosComponent, canActivate: [authGuard] },
      { path: 'personal', component: PersonasComponent, canActivate: [authGuard] },
      { path: 'areas', component: GestionAreasComponent, canActivate: [authGuard] },
      { path: 'editoriales', component: GestionEditorialesComponent, canActivate: [authGuard] },
      { path: 'tipos', component: GestionTiposComponent, canActivate: [authGuard] },
      { path: 'autores', component: GestionAutoresComponent, canActivate: [authGuard] },
      { path: 'roles', component: GestionRolesComponent, canActivate: [authGuard] },
      { path: 'menus', component: GestionMenusComponent, canActivate: [authGuard] },
      { path: 'asignar-procesos', component: AsignarProcesosComponent, canActivate: [authGuard] },
      { path: 'asignar-menus', component: AsignarMenusComponent, canActivate: [authGuard] },
      { path: 'asignar-roles', component: AsignarRolesComponent, canActivate: [authGuard] },
      { path: 'textos', component: GestionTextosComponent, canActivate: [authGuard] },
      { path: 'ejemplares', component: GestionEjemplaresComponent, canActivate: [authGuard] },
      { path: 'prestamos', component: GestionPrestamosComponent, canActivate: [authGuard] },
      { path: 'devoluciones', component: GestionDevolucionesComponent, canActivate: [authGuard] },
      { path: 'anular-devoluciones', component: AnularDevolucionesComponent, canActivate: [authGuard] },
      { path: 'calendario', component: CalendarioComponent },
      { path: 'visor/:codt', component: VisorEjemplarComponent },
      { path: '', component: BusquedaPublicaComponent, pathMatch: 'full' }
    ]
  },
  {
    path: '**',
    redirectTo: ''
  }
];
