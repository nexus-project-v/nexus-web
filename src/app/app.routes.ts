import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'chg', pathMatch: 'full' },

  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then(m => m.LoginComponent),
  },

  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./app-shell/app-shell.component').then(m => m.AppShellComponent),
    children: [
      {
        path: 'chg',
        loadComponent: () => import('./features/chg/gmud-main/gmud-main.component').then(m => m.GmudMainComponent)
      },
      {
        path: 'chg/detail/:id',
        loadComponent: () => import('./features/chg/gmud-detail/gmud-detail.component').then(m => m.GmudDetailComponent)
      },
      {
        path: 'components',
        loadComponent: () => import('./features/catalog/catalog.component').then(m => m.CatalogComponent),
      },
      { path: 'home', redirectTo: 'chg', pathMatch: 'full' },
      { path: '', redirectTo: 'chg', pathMatch: 'full' },
    ],
  },

  { path: '**', redirectTo: 'login' },
];
