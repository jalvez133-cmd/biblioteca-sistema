import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage)
  },
  {
    path: 'prestamos',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/prestamos/prestamos.page').then(m => m.PrestamosPage)
  },
  { path: '**', redirectTo: 'login' }
];
