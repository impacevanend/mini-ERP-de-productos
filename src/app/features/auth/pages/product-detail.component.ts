// src/app/features/products/pages/product-detail.component.ts
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router,RouterModule } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { Product } from '../product.model';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [
    RouterModule,
    CommonModule,
    MatCardModule, MatButtonModule, MatIconModule, MatProgressBarModule
  ],
  template: `
    <button mat-button (click)="back()">
      <mat-icon>arrow_back</mat-icon> Volver
    </button>

    <!-- barra de progreso por si hay latencia -->
    <mat-progress-bar *ngIf="loading()" mode="indeterminate"></mat-progress-bar>

    <ng-container *ngIf="product(); else notFound">
      <mat-card class="p-card" *ngIf="!loading(); else skeleton">
        <mat-card-title class="title">{{ product()!.name }}</mat-card-title>
        <mat-card-content>
          <div class="row"><strong>SKU:</strong> {{ product()!.sku }}</div>
          <div class="row"><strong>Precio:</strong> \${{ product()!.price }}</div>
          <div class="row"><strong>Stock:</strong> {{ product()!.stock }}</div>
        </mat-card-content>
      </mat-card>
    </ng-container>

    <ng-template #notFound>
      <mat-card class="p-card">
        <mat-card-title>Producto no encontrado</mat-card-title>
        <mat-card-content>El recurso solicitado no existe.</mat-card-content>
      </mat-card>
    </ng-template>

    <ng-template #skeleton>
      <mat-card class="p-card skeleton">
        <div class="sk-line w-60"></div>
        <div class="sk-line w-40"></div>
        <div class="sk-line w-30"></div>
      </mat-card>
    </ng-template>
  `,
  styles: [`
    .p-card { margin-top: 8px; }
    .row { margin: 6px 0; }
    .title { margin-bottom: 8px; }

    /* Skeleton muy simple */
    .skeleton .sk-line {
      height: 14px; margin: 10px 0; border-radius: 6px;
      background: linear-gradient(90deg, #eee 25%, #ddd 37%, #eee 63%);
      background-size: 400% 100%; animation: sk 1.2s ease-in-out infinite;
    }
    .skeleton .w-60 { width: 60%; }
    .skeleton .w-40 { width: 40%; }
    .skeleton .w-30 { width: 30%; }
    @keyframes sk { 0% {background-position: 100% 0} 100% {background-position: 0 0} }
  `]
})
export class ProductDetailComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  product = signal<Product | null | undefined>(undefined);
  loading = signal(true);

  constructor() {
    // El resolver ya esperó por nosotros: data['product'] es Product|null
    const p = this.route.snapshot.data['product'] as Product | null;
    this.product.set(p);
    // damos un pequeño respiro para ver el skeleton si hace falta
    setTimeout(() => this.loading.set(false), 150);
  }

  back() { this.router.navigate(['/products']); }
}
