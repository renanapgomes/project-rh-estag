import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { LocalStorageService } from '../services/local-storage.service';
import { Parente } from '../shared/models/parente';

@Injectable({
  providedIn: 'root'
})
export class ParentesService {

  private apiUrl = environment.pathRequest.apiUrlEstagiario;

  constructor(private http: HttpClient, private localStorageService: LocalStorageService) { }

  getParentesPorServidorId(): Observable<Parente[]> {
      return this.http.get<Parente[]>(`${this.apiUrl}/servidores/estagiarios/parentes`, { withCredentials: true });
  }
}
