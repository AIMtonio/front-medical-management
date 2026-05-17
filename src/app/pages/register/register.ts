import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService, RegisterPayload } from '../../services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  registerForm: FormGroup;

  // Signals → Angular los detecta inmediatamente en modo zoneless
  loading       = signal(false);
  errorMessages = signal<string[]>([]);
  successMsg    = signal('');
  showAlert     = signal(false);

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      username:      ['', [Validators.required, Validators.minLength(3)]],
      passwordHash:  ['', [Validators.required, Validators.minLength(6)]],
      idTipoUsuario: [1,  [Validators.required]],
      nombre:        ['', [Validators.required]],
      apellidos:     ['', [Validators.required]],
      usuarioAlta:   ['admin', [Validators.required]]
    });
  }

  onSubmit(): void {
    if (this.registerForm.invalid) return;

    this.loading.set(true);
    this.errorMessages.set([]);
    this.successMsg.set('');
    this.showAlert.set(false);

    const payload: RegisterPayload = this.registerForm.value;

    this.authService.register(payload).subscribe({
      next: () => {
        this.loading.set(false);
        this.successMsg.set('¡Registro exitoso! Redirigiendo al login...');
        this.showAlert.set(true);
        setTimeout(() => this.router.navigate(['/login']), 2500);
      },
      error: (err) => {
        const apiMessage = err?.error?.message;
        if (Array.isArray(apiMessage)) {
          this.errorMessages.set(apiMessage);
        } else if (typeof apiMessage === 'string') {
          this.errorMessages.set([apiMessage]);
        } else {
          this.errorMessages.set(['Error al registrar. Intenta de nuevo.']);
        }
        this.loading.set(false);
        this.showAlert.set(true);
      }
    });
  }

  dismissAlert(): void {
    this.showAlert.set(false);
    this.errorMessages.set([]);
    this.successMsg.set('');
  }
}
