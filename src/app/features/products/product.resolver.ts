// src/app/features/products/product.resolver.ts
import { ResolveFn, ActivatedRouteSnapshot } from '@angular/router';
import { inject } from '@angular/core';
import { of, catchError } from 'rxjs';
import { ProductService } from './product.service';
import { Product } from './product.model';

export const productResolver: ResolveFn<Product | null> =
  (route: ActivatedRouteSnapshot) => {
    const api = inject(ProductService);
    const id = Number(route.paramMap.get('id'));
    return api.get(id).pipe(
      catchError(() => of(null))
    );
  };
