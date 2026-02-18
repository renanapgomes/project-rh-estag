import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cargo } from '../shared/models/cargo';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CargosGerenciaService {

  private apiUrl = environment.pathRequest.apiUrlEstagiario;

  constructor(private http: HttpClient) { }

  getCargosPorServidorId(): Observable<Cargo[]> {
    return this.http.get<Cargo[]>(`${this.apiUrl}/servidores/gerencia/cargos`, { 
      withCredentials: true 
    });
  }
}
