import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Appointments } from './pages/appointments/appointments';
import { Dashboard } from './pages/dashboard/dashboard';
import { Services } from './pages/services/services';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'dashboard', component: Dashboard },
  { path: 'appointments', component: Appointments },
  { path: 'services', component: Services },
  { path: '**', redirectTo: 'login' }
];
