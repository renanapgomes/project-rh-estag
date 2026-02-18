import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { LocalStorageService } from '../services/local-storage.service';
import { FormacaoAcademica } from '../shared/models/formacao-academica';

@Injectable({
  providedIn: 'root'
})
export class FormacoesAcademicasService {

  private apiUrl = environment.pathRequest.apiUrlEstagiario;

  constructor(private http: HttpClient, private localStorageService: LocalStorageService) { }

  getFormacoesAcademicasPorServidorId(): Observable<FormacaoAcademica[]> {   
      return this.http.get<FormacaoAcademica[]>(`${this.apiUrl}/servidores/estagiarios/formacoesacademicas`, { withCredentials: true });
  }
}
