import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { LocalStorageService } from '../services/local-storage.service';

@Injectable({
  providedIn: 'root',
})
export class RelatoriosService {

  private apiUrl = environment.pathRequest.apiUrlEstagiario;

  constructor(private http: HttpClient, private localStorageService: LocalStorageService) { }

  getHoleritePDF(ano: number, mes: number, download: boolean = false): Observable<any> {

    
    const url = `${this.apiUrl}/servidores/estagiarios/relatorios/holerites/${ano}/${mes}?download=${download}`;

    let headers = new HttpHeaders({
      'Accept': 'application/json'
    });

    return this.http.get(url, { headers, responseType: download ? 'arraybuffer' as 'json' : 'json', withCredentials: true });
  }

  getAnosMeses(): Observable<any[]> {
      return this.http.get<any[]>(`${this.apiUrl}/servidores/estagiarios/relatorios/holerites/anosmeses`, { withCredentials: true });
  }
}