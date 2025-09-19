// src/app/features/products/product.service.ts
import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Product } from './product.model';

export interface Page<T> { data: T[]; total: number; }

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:3001/products';

  // <-- NUEVO
  get(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${id}`);
  }

  listPaged(params?: {
    q?: string;
    name_like?: string;
    sku_like?: string;
    _page?: number;
    _limit?: number;
    _sort?: keyof Product | string;
    _order?: 'asc' | 'desc';
  }): Observable<Page<Product>> {

    let hp = new HttpParams();
    for (const [k, v] of Object.entries(params ?? {})) {
      if (k === 'q') continue;
      if (v !== undefined && v !== null && v !== '') hp = hp.set(k, String(v));
    }

    const q = (params?.q ?? '').trim().toLowerCase();

    return this.http.get<Product[]>(this.baseUrl, {
      params: hp,
      observe: 'response',
    }).pipe(
      map(res => {
        let data = res.body ?? [];

        if (q) {
          data = data.filter(p =>
            p.name.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q)
          );
        }
        if (params?.name_like) {
          const s = params.name_like.toLowerCase();
          data = data.filter(p => p.name.toLowerCase().includes(s));
        }
        if (params?.sku_like) {
          const s = params.sku_like.toLowerCase();
          data = data.filter(p => p.sku.toLowerCase().includes(s));
        }

        return {
          data,
          total: Number(res.headers.get('X-Total-Count')) || data.length
        };
      })
    );
  }
}
