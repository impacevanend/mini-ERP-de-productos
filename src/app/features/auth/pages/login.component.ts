// src/app/features/auth/pages/login.component.ts
import { Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';
import { AuthService } from '../services/auth.service'; 

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, NgIf], // <-- NgIf para *ngIf
  template: `
    <h2>Login</h2>
    <form (ngSubmit)="submit()">
      <input [(ngModel)]="user" name="user" placeholder="usuario" required />
      <input [(ngModel)]="pass" name="pass" placeholder="password" type="password" required />
      <button type="submit">Entrar</button>
      <p *ngIf="error()">Credenciales inválidas</p>
    </form>
  `,
})
export class LoginComponent {
  user = '';
  pass = '';
  error = signal(false);

  constructor(private auth: AuthService, private router: Router) {}

  submit() {
    this.error.set(false);
    const ok = this.auth.login(this.user, this.pass);
    ok ? this.router.navigateByUrl('/products') : this.error.set(true);
  }
}
