import { Component, OnInit, signal, computed } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { forkJoin } from 'rxjs';
import { AppointmentsService, CitaItem, CitasResponse, Paciente, Doctor } from '../../services/appointments';
import { CatalogService, PrecioItem } from '../../services/catalog';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, DatePipe],
  templateUrl: './appointments.html',
  styleUrl: './appointments.scss',
})
export class Appointments implements OnInit {
  citas            = signal<CitaItem[]>([]);
  totalCitas       = signal(0);
  pacientes        = signal<Paciente[]>([]);
  doctores         = signal<Doctor[]>([]);
  precios          = signal<PrecioItem[]>([]);
  costoSeleccionado = signal('');

  cancelMsg        = signal('');
  canceling        = signal(false);
  loading          = signal(false);
  loadingCatalogos = signal(false);
  saving           = signal(false);
  errorMsg         = signal('');
  successMsg       = signal('');
  formMode         = signal<null | 'new' | 'edit'>(null);
  editingCita      = signal<CitaItem | null>(null);

  canWrite = computed(() => {
    const t = this.authService.getTipoUsuario();
    return t === 'Doctor' || t === 'Administrador';
  });

  newForm:  FormGroup;
  editForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private appointmentsService: AppointmentsService,
    private catalogService: CatalogService,
    private authService: AuthService
  ) {
    this.newForm = this.fb.group({
      idPaciente: ['', Validators.required],
      idDoctor:   ['', Validators.required],
      idPrecio:   ['', Validators.required],
      costo:      [{ value: '', disabled: true }],
      fechaHora:  ['', Validators.required],
    });

    this.editForm = this.fb.group({
      fechaHora: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadCitas();
    if (this.canWrite()) {
      this.loadCatalogos();
    }
  }

  loadCitas(): void {
    const payload = this.authService.decodeToken();
    if (!payload) return;
    this.loading.set(true);
    this.errorMsg.set('');
    this.appointmentsService.getByUsuario(payload.sub).subscribe({
      next: (res: CitasResponse) => {
        this.citas.set(res.citas);
        this.totalCitas.set(res.totalCitas);
        this.loading.set(false);
      },
      error: () => {
        this.errorMsg.set('No se pudieron cargar las citas.');
        this.loading.set(false);
      }
    });
  }

  loadCatalogos(): void {
    this.loadingCatalogos.set(true);
    forkJoin({
      pacientes: this.appointmentsService.getPacientesActivos(),
      doctores:  this.appointmentsService.getDoctoresActivos(),
      precios:   this.catalogService.getAll()
    }).subscribe({
      next: ({ pacientes, doctores, precios }) => {
        this.pacientes.set(pacientes.pacientes);
        this.doctores.set(doctores.doctores);
        this.precios.set(precios.precios.filter(p => (p as any).activo !== false));
        this.loadingCatalogos.set(false);
      },
      error: () => {
        this.errorMsg.set('No se pudieron cargar los catálogos.');
        this.loadingCatalogos.set(false);
      }
    });
  }

  onPrecioChange(event: Event): void {
    const idPrecio = Number((event.target as HTMLSelectElement).value);
    const precio = this.precios().find(p => p.idPrecio === idPrecio);
    const costo = precio ? `$ ${precio.costo}` : '';
    this.costoSeleccionado.set(costo);
    this.newForm.patchValue({ costo });
  }

  openNewForm(): void {
    this.newForm.reset({ costo: { value: '', disabled: true } });
    this.costoSeleccionado.set('');
    this.editingCita.set(null);
    this.successMsg.set('');
    this.errorMsg.set('');
    this.formMode.set('new');
  }

  openEdit(cita: CitaItem): void {
    if (!this.canWrite()) return;
    this.editingCita.set(cita);
    const d = new Date(cita.fechaHora);
    const pad = (n: number) => n.toString().padStart(2, '0');
    this.editForm.patchValue({
      fechaHora: `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
    });
    this.successMsg.set('');
    this.errorMsg.set('');
    this.cancelMsg.set('');
    this.formMode.set('edit');
  }

  closeForm(): void {
    this.formMode.set(null);
    this.editingCita.set(null);
    this.costoSeleccionado.set('');
    this.newForm.reset();
    this.editForm.reset();
  }

  onSubmitNew(): void {
    if (this.newForm.invalid || !this.canWrite()) return;
    this.saving.set(true);
    const payload = this.authService.decodeToken();
    const { idPaciente, idDoctor, idPrecio, fechaHora } = this.newForm.getRawValue();
    const body = {
      idPaciente: Number(idPaciente),
      idDoctor:   Number(idDoctor),
      fechaHora,
      idPrecio:   Number(idPrecio),
      usuarioAlta: payload?.username ?? 'admin'
    };

    this.appointmentsService.create(body).subscribe({
      next: () => {
        this.successMsg.set('Cita registrada exitosamente.');
        this.saving.set(false);
        this.closeForm();
        this.loadCitas();
      },
      error: () => {
        this.errorMsg.set('Error al registrar la cita.');
        this.saving.set(false);
      }
    });
  }

  onSubmitEdit(): void {
    if (this.editForm.invalid || !this.canWrite()) return;
    const cita = this.editingCita();
    if (!cita) return;
    this.saving.set(true);
    const payload = this.authService.decodeToken();
    const body = { ...this.editForm.value, usuarioModificacion: payload?.username ?? 'admin' };

    this.appointmentsService.update(cita.idCita, body).subscribe({
      next: () => {
        this.successMsg.set('Cita actualizada correctamente.');
        this.saving.set(false);
        this.closeForm();
        this.loadCitas();
      },
      error: () => {
        this.errorMsg.set('Error al actualizar la cita.');
        this.saving.set(false);
      }
    });
  }

  cancelCita(cita: CitaItem): void {
    if (!this.canWrite() || !confirm(`¿Deseas cancelar la cita #${cita.idCita}?`)) return;
    this.canceling.set(true);
    this.cancelMsg.set('');
    this.errorMsg.set('');
    const payload = this.authService.decodeToken();
    const usuarioBaja = payload?.username ?? 'admin';

    this.appointmentsService.cancel(cita.idCita, usuarioBaja).subscribe({
      next: (res) => {
        this.cancelMsg.set(res.message ?? `La cita #${cita.idCita} fue cancelada.`);
        this.canceling.set(false);
        this.loadCitas();
      },
      error: () => {
        this.errorMsg.set('No se pudo cancelar la cita.');
        this.canceling.set(false);
      }
    });
  }
}
