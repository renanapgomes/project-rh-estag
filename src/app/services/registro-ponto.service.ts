import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { LocalStorageService } from '../services/local-storage.service';
@Injectable({
  providedIn: 'root'
})
export class RegistroPontoService {

  private urlFreq = environment.pathRequest.apiUrlEstagiario;

  constructor(private http: HttpClient, private localStorageService: LocalStorageService) { }

  incluirFrequencia(frequencia: any) {
      return this.http.post(`${this.urlFreq}/servidores/estagiarios/frequencias`, frequencia, { withCredentials: true });
  }

  listarFrequencia(anomes: string): Observable<any[]> {
      return this.http.get<any[]>(`${this.urlFreq}/servidores/estagiarios/frequencias/${anomes}`, { withCredentials: true });
  }

  alterarFrequencia(idFrequencia: string, frequencia: any) {
      return this.http.put(`${this.urlFreq}/servidores/estagiarios/frequencias/${idFrequencia}`, frequencia, { withCredentials: true });
  
  }

  removerPonto(idFrequencia: string): Observable<void> {
      return this.http.delete<void>(`${this.urlFreq}/servidores/estagiarios/frequencias/${idFrequencia}`, { withCredentials: true });
  }

  enviarFrequencias(frequencias: any[]): Observable<any> {
      return this.http.post(`${this.urlFreq}/servidores/estagiarios/frequencias/situacoes/agregacao`, { diasMes: frequencias }, { withCredentials: true });
  }
}
