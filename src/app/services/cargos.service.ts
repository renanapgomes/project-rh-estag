import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cargo } from '../shared/models/cargo';
import { environment } from '../../environments/environment';
import { LocalStorageService } from '../services/local-storage.service';

@Injectable({
  providedIn: 'root'
})
export class CargosService {

  private apiUrl = environment.pathRequest.apiUrlEstagiario;

  constructor(private http: HttpClient, private localStorageService: LocalStorageService) { }

  getCargosPorServidorId(): Observable<Cargo[]> {

      return this.http.get<Cargo[]>(`${this.apiUrl}/servidores/estagiarios/cargos`, { withCredentials: true });
  }
}
