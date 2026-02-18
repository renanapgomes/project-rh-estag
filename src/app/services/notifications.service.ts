import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { MessageService } from './message.service';


export interface Notifications {
  idServidor: number;
  tipo?: string;
  motivoDescredenciamento: string | null;
  dataExoneracao: string;
  dataLimite?: string;
  justificativaEstagiario?: string | null;
  justificativaGestor?: string | null;
  status: 'PENDENTE' | 'CIENTE' | 'RECORRIDO' | 'DE ACORDO' | 'RECONSIDERACAO' | 'DESCREDENCIAMENTO';
  lida?: number;
  idSituacao: number;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationsService {
  private apiUrl = environment.pathRequest.apiUrlEstagiario;
  private useMockData = false;

  constructor(private http: HttpClient, private messageService: MessageService) {}

  /**
   * Mapeia idSituacao para status correspondente
   */
  private mapearIdSituacaoParaStatus(idSituacao: number): Notifications['status'] {
    switch (idSituacao) {
      case 24:
        return 'RECORRIDO';
      case 33:
        return 'CIENTE';
      case 35:
        return 'DESCREDENCIAMENTO';
     case 14:
        return 'DE ACORDO';  
     case 25:
        return 'RECONSIDERACAO';     
      default:
        return 'PENDENTE';
    }
  }

  /**
   * Lista todas as notificações do estagiário logado
   */
  listarNotificacoes(): Observable<Notifications[]> {
    return this.http.get<Notifications[]>(`${this.apiUrl}/servidores/estagiarios/descredenciamento`, {
      withCredentials: true
    }).pipe(
      map(notificacoes => notificacoes.map(notificacao => ({
        ...notificacao,
        status: this.mapearIdSituacaoParaStatus(notificacao.idSituacao),
        dataLimite: notificacao.dataLimite || this.calcularDataLimite(notificacao.dataExoneracao, notificacao.idSituacao),
        tipo: notificacao.tipo || 'Descredenciamento',
        lida: notificacao.lida
      } as Notifications)))
    );
  }

  /**
   * Calcula dataLimite com base na dataExoneracao
   * Se idSituacao for 24 (RECORRIDO), adiciona 5 dias, caso contrário adiciona 3 dias
   */
  private calcularDataLimite(dataExoneracao: string, idSituacao: number): string {
    const date = new Date(dataExoneracao);
    const diasAdicionar = idSituacao === 24 ? 5 : 3;
    date.setDate(date.getDate() + diasAdicionar);
    return date.toISOString().split('T')[0];
  }


  /**
   * Marca a notificação como lida
   */
  marcarComoLida(): Observable<any> {
    return this.http.patch<any>(`${this.apiUrl}/servidores/estagiarios/descredenciamento/lida`, {}, {
      withCredentials: true
    });
  }

  /**
   * Tomar ciência do descredenciamento
   */
  tomarCiencia(justificativa?: string): Observable<any> {
    const justificativaValue = justificativa || '';
    const url = `${this.apiUrl}/servidores/estagiarios/descredenciamento/ciencia?justificativa=${encodeURI(justificativaValue)}`;
    return this.http.post<any>(url, {}, {
      withCredentials: true
    });
  }

  /**
   * Recorrer ao descredenciamento
   */
  recorrer(justificativa: string): Observable<any> {
    const body = { justificativa };
    return this.http.post<any>(`${this.apiUrl}/servidores/estagiarios/descredenciamento/recorrer`, body, {
      withCredentials: true
    }).pipe(
      catchError((error) => {
        this.messageService.showMessage('Ocorreu um erro ao recorrer. Tente novamente.');
        return throwError(() => error);
      })
    );
  }
}