import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface PrecioItem {
  idPrecio: number;
  actividad: string;
  costo: string;
}

export interface PreciosResponse {
  total: number;
  precios: PrecioItem[];
}

export interface CreatePrecioPayload {
  actividad: string;
  costo: number;
  usuarioAlta: string;
}

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  getAll(): Observable<PreciosResponse> {
    return this.http.get<PreciosResponse>(`${this.baseUrl}/catalogo-precio`);
  }

  create(payload: CreatePrecioPayload): Observable<any> {
    return this.http.post(`${this.baseUrl}/catalogo-precio`, payload);
  }

  delete(idPrecio: number, usuarioBaja: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/catalogo-precio/${idPrecio}?usuarioBaja=${usuarioBaja}`);
  }
}
