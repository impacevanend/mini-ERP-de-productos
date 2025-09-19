// src/app/features/products/pages/product-list.component.ts
import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule, NgIf } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { toSignal, toObservable, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, startWith, switchMap, tap, catchError, of } from 'rxjs';

import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { Product } from '../product.model';
import { ProductService } from '../product.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule, NgIf, ReactiveFormsModule,
    MatTableModule, MatButtonModule, MatFormFieldModule, MatInputModule,
    MatIconModule, MatPaginatorModule, MatSortModule, MatProgressBarModule
  ],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent {
  private api = inject(ProductService);
  private router = inject(Router);
  private route  = inject(ActivatedRoute);

  displayedColumns = ['sku', 'name', 'price', 'stock'];
  rows    = signal<Product[]>([]);
  total   = signal(0);
  loading = signal(false);

  pageIndex     = signal(0);
  pageSize      = signal(10);
  sortActive    = signal<'name' | 'price' | 'stock' | 'sku'>('name');
  sortDirection = signal<'asc' | 'desc'>('asc');

  form = new FormGroup({
    q:    new FormControl<string>(''),
    name: new FormControl<string>(''),
    sku:  new FormControl<string>(''),
  });

  constructor() {
    // hidratar desde la URL (estado compartible)
    const pm = this.route.snapshot.queryParamMap;
    this.form.patchValue({
      q: pm.get('q') ?? '',
      name: pm.get('name_like') ?? '',
      sku: pm.get('sku_like') ?? ''
    }, { emitEvent: false });

    this.pageIndex.set(Math.max(0, (Number(pm.get('_page')) || 1) - 1));
    this.pageSize.set(Number(pm.get('_limit')) || 10);
    this.sortActive.set((pm.get('_sort') as any) || 'name');
    this.sortDirection.set((pm.get('_order') as any) || 'asc');

    // ⚠️ Todo el refetch se hace en un único stream con switchMap
    toObservable(this.queryParams).pipe(
      distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
      tap(qp => {
        this.router.navigate([], { relativeTo: this.route, queryParams: qp, replaceUrl: true });
        this.loading.set(true);
      }),
      switchMap(qp =>
        this.api.listPaged(qp).pipe(
          catchError(() => of({ data: [], total: 0 }))
        )
      ),
      takeUntilDestroyed()
    ).subscribe(({ data, total }) => {
      this.rows.set(data);
      this.total.set(total);
      this.loading.set(false);
    });
  }

  // Form como signal (con debounce)
  private formValue = toSignal(
    this.form.valueChanges.pipe(
      startWith(this.form.getRawValue()),
      debounceTime(300),
      distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b))
    ),
    { initialValue: this.form.getRawValue() }
  );

  // Parámetros para json-server (no mutamos aquí, solo exponemos el estado)
  private queryParams = computed(() => {
    const fv = this.formValue();
    return {
      q: fv.q || undefined,
      name_like: fv.name || undefined,
      sku_like: fv.sku || undefined,
      _page: this.pageIndex() + 1,
      _limit: this.pageSize(),
      _sort: this.sortActive(),
      _order: this.sortDirection()
    };
  });

  // Eventos UI
  onPage(ev: PageEvent) {
    this.pageIndex.set(ev.pageIndex);
    this.pageSize.set(ev.pageSize);
  }

  onSort(ev: Sort) {
    if (!ev.active || !ev.direction) {
      this.sortActive.set('name');
      this.sortDirection.set('asc');
      return;
    }
    this.sortActive.set(ev.active as any);
    this.sortDirection.set(ev.direction as 'asc' | 'desc');
  }

  clearFilters() {
    this.form.reset({ q: '', name: '', sku: '' });
    this.pageIndex.set(0);
  }

  new() {
    this.router.navigate(['/products/new']);
  }
}
