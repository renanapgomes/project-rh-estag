import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { LocalStorageService } from '../services/local-storage.service';
import { Email } from '../shared/models/email';

@Injectable({
  providedIn: 'root'
})
export class EmailsService {

  private apiUrl = environment.pathRequest.apiUrlEstagiario;

  constructor(private http: HttpClient, private localStorageService: LocalStorageService) { }
  getEmailsPorServidorId(): Observable<Email[]> {
      return this.http.get<Email[]>(`${this.apiUrl}/servidores/estagiarios/emails/pessoal`, { withCredentials: true });
  }

  atualizarEmails(email: Email): Observable<any> {

    JSON.stringify(email);

    return this.http.patch(`${this.apiUrl}/servidores/estagiarios/emails/pessoal`, email, { withCredentials: true });

  }
}