import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { LocalStorageService } from '../services/local-storage.service';
import { UnidadeDeServico } from '../shared/models/unidade-de-servico';

@Injectable({
  providedIn: 'root'
})
export class UnidadesDeServicoService {

  private apiUrl = environment.pathRequest.apiUrlEstagiario;

  constructor(private http: HttpClient, private localStorageService: LocalStorageService) { }

  getUnidadesDeServicoPorServidorId(): Observable<UnidadeDeServico[]> {   
      return this.http.get<UnidadeDeServico[]>(`${this.apiUrl}/servidores/estagiarios/unidadesservico`, { withCredentials: true });
  }
}
