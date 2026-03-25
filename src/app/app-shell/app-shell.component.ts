import { Component, inject, computed } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/auth/auth.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.scss',
})
export class AppShellComponent {
  private authService = inject(AuthService);

  readonly userName    = computed(() => this.authService.currentUser()?.name ?? '');
  readonly userInitial = computed(() => this.authService.currentUser()?.name?.[0] ?? 'U');

  logout(): void {
    this.authService.logout();
  }
}
