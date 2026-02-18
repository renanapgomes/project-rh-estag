import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { PessoaAutocomplete, ResultadoPesquisa, PaginatedResponse, Unidade as Estrutura } from '../gerencia-registro-ponto/gerencia-registro-ponto.page';
import { LocalStorageService } from '../services/local-storage.service';
import { tap } from 'rxjs/operators';


@Injectable({
  providedIn: 'root'
})
export class GerenciaRegistroPontoService {
  private apiUrl = environment.pathRequest.apiUrlEstagiario;

  constructor(private http: HttpClient) { }

  pesquisar(nome: string | null, status: number, id_estrutura: number, ano: string | null, mes: string | null, currentPage: number, pageSize: number) {

    const params: any = {};
    if (nome) params.nome = nome;
    if (status) params.id_status = status;
    if (id_estrutura) params.id_estrutura = id_estrutura;
    if (ano) params.id_ano = ano;
    if (mes) params.id_mes = mes;
    params.page = currentPage;
    params.size = pageSize;

    return this.http.get<PaginatedResponse<ResultadoPesquisa>>(`${this.apiUrl}/servidores/estagiarios/frequencias/pesquisarMesesFrequencias`, { params, withCredentials: true });
  }

  listarUnidades() {
    return this.http.get<Estrutura[]>(`${this.apiUrl}/servidores/estagiarios/frequencias/listarEstrutura`, {
      withCredentials: true
    });
  }

  homologar(idFrequencia: number) {
    const body = {
      idFrequencia: idFrequencia // Cuidado: Se seu backend espera { "idFrequencia": valor } diretamente no corpo
    };

    return this.http.patch<any>(`${this.apiUrl}/servidores/estagiarios/frequencias/homologarProc`, body, {
      withCredentials: true
    });
  }

  naoHomologar(idFrequencia: number) {
    const body = {
      idFrequencia: idFrequencia // Cuidado: Se seu backend espera { "idFrequencia": valor } diretamente no corpo
    };

    return this.http.patch<any>(`${this.apiUrl}/servidores/estagiarios/frequencias/naohomologarProc`, body, {
      withCredentials: true
    });
  }

    homologarLote(idServidor: number, anoMes: string) {
    const body = {
      idServidor: idServidor,
      anomes: anoMes // Cuidado: Se seu backend espera { "idFrequencia": valor } diretamente no corpo
    };

    return this.http.patch<any>(`${this.apiUrl}/servidores/estagiarios/frequencias/homologarProcLote`, body, {
      withCredentials: true
    });
  }

  listarFrequencia(anomes: string, idServidor: number): Observable<any[]> {
      return this.http.get<any[]>(`${this.apiUrl}/servidores/estagiarios/frequencias/listarGerencia/${idServidor}/${anomes}`, { withCredentials:true });
  }

  incluirFrequenciaGerencia(frequencia: { data: string; horarioEntrada: any; horarioSaida: any; tipoOcorrencia: any; justificativa: any; modeloTrabalho: any; idServidor: number; }) {
    console.log('incluirFrequenciaGerencia')
    return this.http.post(`${this.apiUrl}/servidores/estagiarios/frequencias/incluirGerencia`, frequencia, { withCredentials:true });
  }
  
  alterarFrequenciaGerencia(id: any, frequencia: { data: string; horarioEntrada: any; horarioSaida: any; tipoOcorrencia: any; justificativa: any; modeloTrabalho: any; idServidor: number; }) {
    return this.http.put(`${this.apiUrl}/servidores/estagiarios/frequencias/alterarGerencia/${id}`, frequencia, { withCredentials:true });
  }

}
