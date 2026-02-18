import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { LocalStorageService } from '../services/local-storage.service';
import { RequerimentoAfastamento } from '../shared/models/requerimento-afastamento.model';

@Injectable({
  providedIn: 'root'
})
export class RequerimentoAfastamentoService {

  private apiUrl = environment.pathRequest.apiUrlEstagiario;

  constructor(private http: HttpClient, private localStorageService: LocalStorageService) { }

  inserirRequerimento(requerimento: RequerimentoAfastamento) {
      return this.http.post(`${this.apiUrl}/servidores/estagiarios/afastamentos`, requerimento, { withCredentials: true });
  }

  uploadDocumento(file: File) {
    const formData = new FormData();
    formData.append('arquivo', file, file.name);

    const headers = new HttpHeaders({
      'accept': 'application/json'
    });

    return this.http.post(`${this.apiUrl}/servidores/estagiarios/documentos`, formData, { headers, withCredentials: true });
  }
}
