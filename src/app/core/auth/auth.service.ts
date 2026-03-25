import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { inject } from '@angular/core';

export interface User {
  id: number;
  email: string;
  name: string;
  role: 'admin' | 'user';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router);

  private readonly MOCK_CREDENTIALS = {
    email: 'admin@nexus.com',
    password: 'nexus123',
    user: {
      id: 1,
      email: 'admin@nexus.com',
      name: 'Admin Nexus',
      role: 'admin' as const,
    },
  };

  private readonly _currentUser = signal<User | null>(null);

  readonly currentUser = this._currentUser.asReadonly();
  readonly isLoggedIn = computed(() => !!this._currentUser());

  login(email: string, password: string): boolean {
    const { MOCK_CREDENTIALS } = this;

    if (
      email.trim().toLowerCase() === MOCK_CREDENTIALS.email &&
      password === MOCK_CREDENTIALS.password
    ) {
      this._currentUser.set(MOCK_CREDENTIALS.user);
      console.info('[Auth] Login bem-sucedido', { user: MOCK_CREDENTIALS.user.email });
      return true;
    }

    console.warn('[Auth] Credenciais inválidas', { email });
    return false;
  }

  logout(): void {
    const user = this._currentUser();
    this._currentUser.set(null);
    console.info('[Auth] Logout', { user: user?.email });
    this.router.navigate(['/login']);
  }

  getToken(): string {
    // Mock JWT token for interceptor
    return this._currentUser() ? 'mock-jwt-token-nexus-poc' : '';
  }
}
