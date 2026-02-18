import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { LocalStorageService } from '../services/local-storage.service';
import { Supervisor } from '../shared/models/supervisor.model';

@Injectable({
  providedIn: 'root'
})
export class SupervisorService {

  private apiUrl = environment.pathRequest.apiUrlEstagiario;

  constructor(private http: HttpClient, private localStorageService: LocalStorageService) { }

  getSupervisorPorEstagiarioId(): Observable<Supervisor[]> {

      return this.http.get<Supervisor[]>(`${this.apiUrl}/servidores/estagiarios/supervisores`, { withCredentials: true });
   

  }

  removerPonto(hashEstagiario: string, idFrequencia: string) {

  }

  listarFrequencia(param: any, anomes: string) {

  }

  incluirFrequencia(param: any, frequencia: {
    horarioSaida: any;
    situacao: any;
    data: string;
    horarioEntrada: any;
    tipoOcorrencia: any
  }) {

  }

  alterarFrequencia(param: any, id: any, frequencia: {
    horarioSaida: any;
    situacao: any;
    data: string;
    horarioEntrada: any;
    tipoOcorrencia: any
  }) {

  }
}
