import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Telefone } from '../shared/models/telefone';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { LocalStorageService } from '../services/local-storage.service';
@Injectable({
  providedIn: 'root'
})
export class TelefonesService {

  private apiUrl = environment.pathRequest.apiUrlEstagiario;

  constructor(private http: HttpClient, private localStorageService: LocalStorageService) { }
  getTelefonesPorServidorId(): Observable<Telefone[]> {
      return this.http.get<Telefone[]>(`${this.apiUrl}/servidores/estagiarios/telefones`, { withCredentials: true });
  }

  atualizarTelefones(telefone: any): Observable<any> {
    JSON.stringify(telefone)

      return this.http.patch(`${this.apiUrl}/servidores/estagiarios/telefones`, telefone, { withCredentials: true });
  }
}
