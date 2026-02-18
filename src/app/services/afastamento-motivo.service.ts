import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { MotivoAfastamento } from '../shared/models/motivo-afastamento.model';
import { environment } from '../../environments/environment';
import { LocalStorageService } from '../services/local-storage.service';
@Injectable({
  providedIn: 'root'
})
export class MotivoAfastamentoService {
  private apiUrl =  environment.pathRequest.apiUrlEstagiario;
  constructor(private http: HttpClient,private localStorageService: LocalStorageService) { }

  carregarMotivoAfastamentos(): Observable<MotivoAfastamento[]> {

    return this.http.get<MotivoAfastamento[]>(`${this.apiUrl}/servidores/estagiarios/afastamentos/direitos`, { withCredentials: true }); 

  }
}

