import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

interface LoginForm {
  email: ReturnType<typeof Validators.required> extends never ? never : string;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  form: FormGroup = this.fb.group({
    email: ['admin@nexus.com', [Validators.required, Validators.email]],
    password: ['nexus123', [Validators.required, Validators.minLength(6)]],
  });

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    const { email, password } = this.form.value as { email: string; password: string };

    // Simulate async login
    setTimeout(() => {
      const success = this.authService.login(email, password);

      if (success) {
        this.router.navigate(['/home']);
      } else {
        this.error.set('E-mail ou senha incorretos. Verifique suas credenciais.');
        this.loading.set(false);
      }
    }, 400);
  }
}
