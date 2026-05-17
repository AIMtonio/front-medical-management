import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  loginForm: FormGroup;

  loading    = signal(false);
  errorMsg   = signal('');
  showAlert  = signal(false);

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) return;

    this.loading.set(true);
    this.errorMsg.set('');
    this.showAlert.set(false);

    const { username, password } = this.loginForm.value;

    this.authService.login({ username, password }).subscribe({
      next: (res) => {
        this.authService.saveSession(res);
        this.loading.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        const msg = err?.error?.message;
        this.errorMsg.set(
          typeof msg === 'string' ? msg : 'Error al iniciar sesión. Intenta de nuevo.'
        );
        this.loading.set(false);
        this.showAlert.set(true);
      }
    });
  }

  dismissAlert(): void {
    this.showAlert.set(false);
    this.errorMsg.set('');
  }
}
