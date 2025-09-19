import { Routes } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { productResolver } from './product.resolver';

export const PRODUCTS_ROUTES: Routes = [
  {
    path: '',
    providers: [provideHttpClient()],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/product-list.component').then(m => m.ProductListComponent),
      },
      {
        path: ':id',
        loadComponent: () =>
          import('./pages/product-detail.component').then(m => m.ProductDetailComponent),
          resolve: {product: productResolver},
          title: "Detalle de produco"
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./pages/product-form.component').then(m => m.ProductFormComponent),
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./pages/product-form.component').then(m => m.ProductFormComponent),
      },
    ],
  },
];
export default PRODUCTS_ROUTES;
