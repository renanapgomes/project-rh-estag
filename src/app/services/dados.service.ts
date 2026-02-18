import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { LocalStorageService } from '../services/local-storage.service';
import { Estagiario } from '../shared/models/estagiario';

@Injectable({
  providedIn: 'root'
})
export class DadosService {

  private apiUrl = environment.pathRequest.apiUrlEstagiario;

  constructor(private http: HttpClient, private localStorageService: LocalStorageService) { }

  getDados(): Observable<Estagiario[]> {
      return this.http.get<Estagiario[]>(`${this.apiUrl}/servidores/`, { withCredentials: true });
  }

  getDadosPorId(): Observable<Estagiario> {

      return this.http.get<Estagiario>(`${this.apiUrl}/servidores/estagiarios/dadospessoais`, { withCredentials: true });
  }
}
