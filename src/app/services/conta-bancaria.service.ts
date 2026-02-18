import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { LocalStorageService } from '../services/local-storage.service';
import { ContaBancaria } from '../shared/models/conta-bancaria';

@Injectable({
  providedIn: 'root'
})
export class ContaBancariaService {

  private apiUrl = environment.pathRequest.apiUrlEstagiario;
  constructor(private http: HttpClient, private localStorageService: LocalStorageService) { }

  getContaBancariaPorServidorId(): Observable<ContaBancaria[]> {

      return this.http.get<ContaBancaria[]>(`${this.apiUrl}/servidores/estagiarios/contasbancarias`, { withCredentials: true });
  }
}
