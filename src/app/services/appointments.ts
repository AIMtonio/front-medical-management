import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

/** Representa una cita médica tal como la devuelve el backend. */
export interface CitaItem {
  idCita: number;
  paciente: string;
  doctor: string;
  fechaHora: string;
  activo: boolean;
  usuarioAlta: string;
  fechaAlta: string;
  usuarioModificacion: string | null;
  fechaModificacion: string | null;
  usuarioBaja: string | null;
  fechaBaja: string | null;
  actividad: string;
  costo: string;
}

/** Respuesta del endpoint GET /cita/usuario/:id */
export interface CitasResponse {
  tipoUsuario: string;
  totalCitas: number;
  citas: CitaItem[];
}

/** Paciente activo del catálogo de usuarios. */
export interface Paciente {
  idUsuario: number;
  nombre: string;
  correo: string | null;
  telefono: string | null;
  fechaNacimiento: string | null;
}

/** Respuesta del endpoint GET /usuario/pacientes/activos */
export interface PacientesResponse {
  total: number;
  pacientes: Paciente[];
}

/** Doctor activo del catálogo de usuarios. */
export interface Doctor {
  idUsuario: number;
  nombre: string;
  correo: string | null;
  telefono: string | null;
}

/** Respuesta del endpoint GET /usuario/doctores/activos */
export interface DoctoresResponse {
  total: number;
  doctores: Doctor[];
}

@Injectable({ providedIn: 'root' })
export class AppointmentsService {
  private baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  /** Obtiene todas las citas del usuario autenticado. */
  getByUsuario(idUsuario: number): Observable<CitasResponse> {
    return this.http.get<CitasResponse>(`${this.baseUrl}/cita/usuario/${idUsuario}`);
  }

  /** Lista de pacientes activos para el formulario de nueva cita. */
  getPacientesActivos(): Observable<PacientesResponse> {
    return this.http.get<PacientesResponse>(`${this.baseUrl}/usuario/pacientes/activos`);
  }

  /** Lista de doctores activos para el formulario de nueva cita. */
  getDoctoresActivos(): Observable<DoctoresResponse> {
    return this.http.get<DoctoresResponse>(`${this.baseUrl}/usuario/doctores/activos`);
  }

  /** Registra una nueva cita médica. Body: { idPaciente, idDoctor, fechaHora, idPrecio, usuarioAlta } */
  create(data: { idPaciente: number; idDoctor: number; fechaHora: string; idPrecio: number; usuarioAlta: string }): Observable<any> {
    return this.http.post(`${this.baseUrl}/cita/asignar`, data);
  }

  /** Actualiza la fecha/hora de una cita existente. */
  update(idCita: number, data: { fechaHora: string; usuarioModificacion: string }): Observable<any> {
    return this.http.put(`${this.baseUrl}/cita/${idCita}`, data);
  }

  /** Da de baja (cancela) una cita. Registra el usuarioBaja como query param. */
  cancel(idCita: number, usuarioBaja: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/cita/${idCita}?usuarioBaja=${usuarioBaja}`);
  }
}
