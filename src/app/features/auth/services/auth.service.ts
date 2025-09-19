// src/app/features/auth/services/auth.service.ts
import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private key = 'sl-token';
  token = signal<string | null>(localStorage.getItem(this.key));

  login(user: string, pass: string): boolean {
    // mock simple
    if (user && pass) {
      const t = window.btoa(`${user}:${Date.now()}`); // <-- string seguro
      localStorage.setItem(this.key, t);
      this.token.set(t);
      return true;
    }
    return false;
  }

  logout() {
    localStorage.removeItem(this.key);
    this.token.set(null);
  }

  isAuthed() { return !!this.token(); }
}
