import { Component, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CatalogService, PrecioItem } from '../../services/catalog';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './services.html',
  styleUrl: './services.scss',
})
export class Services implements OnInit {
  precios      = signal<PrecioItem[]>([]);
  total        = signal(0);
  loading      = signal(false);
  saving       = signal(false);
  deleting     = signal<number | null>(null);
  errorMsg     = signal('');
  successMsg   = signal('');
  showForm     = signal(false);

  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private catalogService: CatalogService,
    private authService: AuthService
  ) {
    this.form = this.fb.group({
      actividad: ['', [Validators.required, Validators.minLength(3)]],
      costo:     ['', [Validators.required, Validators.min(0.01)]]
    });
  }

  ngOnInit(): void {
    this.loadPrecios();
  }

  loadPrecios(): void {
    this.loading.set(true);
    this.catalogService.getAll().subscribe({
      next: (res) => {
        this.precios.set(res.precios);
        this.total.set(res.total);
        this.loading.set(false);
      },
      error: () => {
        this.errorMsg.set('No se pudieron cargar los servicios.');
        this.loading.set(false);
      }
    });
  }

  toggleForm(): void {
    this.showForm.update(v => !v);
    if (!this.showForm()) this.form.reset();
    this.errorMsg.set('');
    this.successMsg.set('');
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.errorMsg.set('');
    this.successMsg.set('');

    const payload = this.authService.decodeToken();
    const body = {
      actividad:   this.form.value.actividad,
      costo:       parseFloat(this.form.value.costo),
      usuarioAlta: payload?.username ?? 'admin'
    };

    this.catalogService.create(body).subscribe({
      next: () => {
        this.successMsg.set(`Servicio "${body.actividad}" registrado correctamente.`);
        this.saving.set(false);
        this.form.reset();
        this.showForm.set(false);
        this.loadPrecios();
      },
      error: (err) => {
        const msg = err?.error?.message;
        this.errorMsg.set(typeof msg === 'string' ? msg : 'Error al registrar el servicio.');
        this.saving.set(false);
      }
    });
  }

  deleteServicio(idPrecio: number, actividad: string): void {
    if (!confirm(`¿Deseas eliminar el servicio "${actividad}"?`)) return;
    this.deleting.set(idPrecio);
    this.errorMsg.set('');
    this.successMsg.set('');

    const payload = this.authService.decodeToken();
    const usuarioBaja = payload?.username ?? 'admin';

    this.catalogService.delete(idPrecio, usuarioBaja).subscribe({
      next: () => {
        this.successMsg.set(`Servicio "${actividad}" eliminado correctamente.`);
        this.deleting.set(null);
        this.loadPrecios();
      },
      error: (err) => {
        const msg = err?.error?.message;
        this.errorMsg.set(typeof msg === 'string' ? msg : 'No se pudo eliminar el servicio.');
        this.deleting.set(null);
      }
    });
  }
}
