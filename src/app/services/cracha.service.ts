import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { LocalStorageService } from '../services/local-storage.service';
import { Cracha } from '../shared/models/cracha.model';

@Injectable({
  providedIn: 'root'
})
export class CrachaService {

  private apiUrl = environment.pathRequest.apiUrlEstagiario;
  constructor(private http: HttpClient, private localStorageService: LocalStorageService) { }

  getCrachaDadosPorServidorId(): Observable<Cracha> {

      return this.http.get<Cracha>(`${this.apiUrl}/servidores/estagiarios/dadoscracha`, { withCredentials: true });
  }

  getCrachaFotoPorServidorId(): Observable<Blob> {

      return this.http.get(`${this.apiUrl}/servidores/estagiarios/dadoscracha/foto`, { responseType: 'blob', withCredentials: true });
  }
}
