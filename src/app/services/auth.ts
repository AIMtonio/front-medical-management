import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { jwtDecode } from 'jwt-decode';
import { environment } from '../../environments/environment';

/** Payload enviado al endpoint de registro. */
export interface RegisterPayload {
  username: string;
  passwordHash: string;
  idTipoUsuario: number;
  nombre: string;
  apellidos: string;
  usuarioAlta: string;
}

/** Credenciales para iniciar sesión. */
export interface LoginPayload {
  username: string;
  password: string;
}

/** Respuesta exitosa del endpoint POST /auth/login. */
export interface LoginResponse {
  accessToken: string;
  expiresIn: string;
}

/** Claims decodificados del JWT. */
export interface JwtPayload {
  sub: number;
  username: string;
  tipoUsuario: string;
  iat: number;
  exp: number;
}

export type TipoUsuario = 'Doctor' | 'Paciente' | 'Administrador' | string;

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'accessToken';

  constructor(private http: HttpClient) {}

  /** Registra un nuevo usuario en el sistema. */
  register(payload: RegisterPayload): Observable<any> {
    return this.http.post(`${environment.apiBaseUrl}/usuario/registro`, payload);
  }

  /** Autentica al usuario y obtiene el accessToken. */
  login(payload: LoginPayload): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${environment.apiBaseUrl}/auth/login`, payload);
  }

  /** Persiste el accessToken en sessionStorage. */
  saveSession(response: LoginResponse): void {
    sessionStorage.setItem(this.TOKEN_KEY, response.accessToken);
  }

  /** Retorna el accessToken almacenado, o null si no existe. */
  getToken(): string | null {
    return sessionStorage.getItem(this.TOKEN_KEY);
  }

  /** Decodifica el JWT y retorna los claims del payload. */
  decodeToken(): JwtPayload | null {
    const token = this.getToken();
    if (!token) return null;
    try {
      return jwtDecode<JwtPayload>(token);
    } catch {
      return null;
    }
  }

  /** Retorna el tipo de usuario del JWT (Doctor, Paciente, Administrador). */
  getTipoUsuario(): TipoUsuario | null {
    return this.decodeToken()?.tipoUsuario ?? null;
  }

  /** Elimina el token de sesión (cierre de sesión). */
  logout(): void {
    sessionStorage.removeItem(this.TOKEN_KEY);
  }

  /** Indica si existe una sesión activa. */
  isLoggedIn(): boolean {
    return !!this.getToken();
  }
}
