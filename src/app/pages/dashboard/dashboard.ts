import { Component, OnInit, signal, computed } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService, TipoUsuario } from '../../services/auth';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  tipoUsuario = signal<TipoUsuario | null>(null);
  username    = signal<string>('');

  /** true para Doctor y Administrador — habilita módulos de gestión. */
  isDoctor = computed(() => {
    const t = this.tipoUsuario();
    return t === 'Doctor' || t === 'Administrador';
  });

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    const payload = this.authService.decodeToken();
    if (payload) {
      this.tipoUsuario.set(payload.tipoUsuario);
      this.username.set(payload.username);
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
