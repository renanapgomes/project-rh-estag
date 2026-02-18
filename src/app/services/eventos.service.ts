import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { LocalStorageService } from '../services/local-storage.service';

@Injectable({
  providedIn: 'root'
})
export class EventosService {
  private urlBase = environment.pathRequest.apiUrlEstagiario;

  constructor(private http: HttpClient, private localStorageService: LocalStorageService) { }
  getEventosCalendario(dataInicio: string, dataFim: string): Observable<any[]> {

   
      let params = new HttpParams()
        .set('dataInicio', dataInicio)
        .set('dataFim', dataFim);
      return this.http.get<any[]>(`${this.urlBase}/servidores/estagiarios/calendarios`, { params, withCredentials: true });
  }

  getEventosCalendarioGerencia(idServidor: number, dataInicio: string, dataFim: string): Observable<any[]> {

    let params = new HttpParams().set('idServidor', idServidor)
      .set('dataInicio', dataInicio)
      .set('dataFim', dataFim);
    return this.http.get<any[]>(`${this.urlBase}/servidores/estagiarios/calendarios/listarGerencia`, { params , withCredentials: true});

  }
}
