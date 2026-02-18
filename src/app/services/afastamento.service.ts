import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { LocalStorageService } from '../services/local-storage.service';
import { Afastamento } from '../shared/models/afastamento.model';

@Injectable({
  providedIn: 'root'
})
export class AfastamentoService {

  private apiUrl = environment.pathRequest.apiUrlEstagiario;

  constructor(private http: HttpClient, private localStorageService: LocalStorageService) { }

  async carregarAfastamentos(anomes: string): Promise<Observable<Afastamento[]>> {
    try {
        return this.http.get<Afastamento[]>(`${this.apiUrl}/servidores/estagiarios/afastamentos/${anomes}`, { withCredentials: true });
      } catch (error) {
      throw error;
    }
  }

  async excluirAfastamentosAzure(idAfastamento: number): Promise<void> {
    
       await  this.http.delete<void>(`${this.apiUrl}/servidores/estagiarios/afastamentos/${idAfastamento}`, { withCredentials: true }).toPromise();
      return;
    
  }
}

