import { Routes } from '@angular/router';
import { ShellComponent } from './shell.component';
import { authGuard } from './features/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/pages/login.component').then(m => m.LoginComponent),
  },

  {
    path: '',
    component: ShellComponent,
    children: [
      {
        path: 'products',
        
        canMatch: [authGuard],
       
        loadChildren: () =>
          import('./features/products/products.routes').then(m => m.default),
      },
      { path: '', pathMatch: 'full', redirectTo: 'products' },
    ],
  },

  { path: '**', redirectTo: '' },
];
