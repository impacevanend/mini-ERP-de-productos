import { Component, effect, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

// Angular Material (¡importante para evitar el error!)
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    RouterOutlet,
    MatSidenavModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './shell.component.html',
  styleUrls: ['./shell.component.css'], // tu proyecto está con CSS, no SCSS
})
export class ShellComponent {
  opened = true;

  private themeKey = 'sl-theme';
  theme = signal<'light' | 'dark'>(
    (localStorage.getItem(this.themeKey) as 'light' | 'dark') || 'light'
  );

  constructor() {
    effect(() => {
      const next = this.theme();
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem(this.themeKey, next);
    });
  }

  toggleTheme() {
    this.theme.update(t => (t === 'light' ? 'dark' : 'light'));
  }
  isDark() { return this.theme() === 'dark'; }
}
