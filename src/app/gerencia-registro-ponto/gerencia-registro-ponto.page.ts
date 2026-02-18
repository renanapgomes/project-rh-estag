import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core'; // Adicionado OnDestroy
import { IonInfiniteScroll, NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { GerenciaRegistroPontoService } from '../services/gerencia-registro-ponto.service';

// Novos imports para o autocomplete
import { FormControl } from '@angular/forms';
import { BehaviorSubject, Observable, Subject, of } from 'rxjs'; // Adicionado 'of'
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

import {
  debounceTime,
  distinctUntilChanged,
  filter,
  switchMap,
  catchError,
  tap // Adicionado tap para controle de visibilidade
} from 'rxjs/operators';

// Interface para a pessoa que virá do autocomplete (ajuste conforme seu backend)
export interface PessoaAutocomplete {
  id: number;
  nome: string;
  // Adicione outros campos se precisar exibir, ex: sobrenome
}

// Interface para a unidade, se o seu service retornar um objeto com nome
export interface Unidade {
  id: number;
  nome: string;
  // Outros campos da unidade se houver
}


export interface ResultadoPesquisa {
  idServidor: number;
  ano: number;
  mes: number;
  nome: string;
  status: string;
  estrutura: string;
}

export interface PaginatedResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  lastPage: boolean;
}

@Component({
  selector: 'app-gerencia-registro-ponto',
  templateUrl: './gerencia-registro-ponto.page.html',
  styleUrls: ['./gerencia-registro-ponto.page.scss'],
})
export class GerenciaRegistroPontoPage implements OnInit {
  @ViewChild(IonInfiniteScroll) infiniteScroll!: IonInfiniteScroll;

  idStatus: number = 0;
  id_estrutura: number = 0;
  listaUnidades: Unidade[] = []; // Tipagem mais específica
  resultados: ResultadoPesquisa[] = []; // Tipagem mais específica
  private apiUrl = environment.pathRequest.apiUrlEstagiario;
  nome: string = "";
  ano: string | null = null;
  mes: string | null = null;


  currentPage: number = 0;
  pageSize: number = 10;
  totalPages: number = 0;
  totalElements: number = 0;
  isLoading: boolean = false;
  hasMoreData: boolean = true;
  anos: number[] = [];
  meses: string[] = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  anoSelecionado: string | null = null;
  mesSelecionado: string | null = null;

  private searchTermSubject = new BehaviorSubject<string>('');

  constructor(
    private gerenciaRegistroPontoService: GerenciaRegistroPontoService,
    private navCtrl: NavController,
    private router: Router, private http: HttpClient
  ) {
    console.log('constructor');
  }

  ngOnInit() {
    this.validarSessao();
    this.carregarUnidades();
    const anoAtual = new Date().getFullYear();
        for (let i = anoAtual; i >= anoAtual - 10; i--) {
    this.anos.push(i);
    }
  }

  

  validarSessao() {
    this.http.get<{ sid?: string, role: string }>(`${this.apiUrl}/validar-sessao`, {
      withCredentials: true
    }).subscribe({
      next: (res) => {
        if (res.sid) {
          localStorage.setItem('SID', res.sid);
          localStorage.setItem('role', res.role);
          localStorage.setItem('isLoggedIn', 'true');
          console.log('Sessão válida');
        }
      },
      error: () => {
        console.log('Sessão não validada')
        this.router.navigate(['/login']);
      }
    });
  }

  pesquisar() {
    this.ano = this.anoSelecionado;
    this.mes = this.mesSelecionado
    this.currentPage = 0;       // Volta para a primeira página
    this.totalPages = 0; 
    this.totalElements = 0; 
    this.resultados = [];            // Limpa a lista de itens exibidos
    this.hasMoreData = true;    // Assume que há mais dados para uma nova pesquisa
    if (this.infiniteScroll) {
      this.infiniteScroll.disabled = false; // Garante que o infinite scroll esteja habilitado
    }
    this.carregarItens();       // Inicia o carregamento da primeira página    
  }

  carregarItens(event?: any) {

    // Evita múltiplas chamadas se já estiver carregando ou se não houver mais dados
    if (this.isLoading || !this.hasMoreData) {
      if (event) {
        event.target.complete(); // Completa o evento do infinite scroll se for o caso
      }
      return;
    }

    this.isLoading = true; 

    this.gerenciaRegistroPontoService.pesquisar(this.nome, this.idStatus, this.id_estrutura, this.ano, this.mes , this.currentPage, this.pageSize).subscribe({
      next: (response: PaginatedResponse<ResultadoPesquisa>) => {
        // Concatena os novos itens com os já existentes
        this.resultados = [...this.resultados, ...response.content];

        // Atualiza as informações de paginação
        this.totalPages = response.totalPages;
        this.totalElements = response.totalElements;
        this.hasMoreData = !response.lastPage; // Verifica se esta é a última página

        if (event) {
          event.target.complete(); // Sinaliza ao infinite scroll que o carregamento foi concluído
        }

        this.isLoading = false; // Finaliza o estado de carregamento
        this.currentPage++;     // Incrementa para a próxima página a ser carregada

        // Se não houver mais dados, desabilita o infinite scroll
        console.log(this.hasMoreData+ ' '+response.lastPage);
        if (!this.hasMoreData && this.infiniteScroll) {
          this.infiniteScroll.disabled = true;
        }
      },
      error: (error) => {
        console.error('Erro ao carregar itens:', error);
        this.isLoading = false; // Em caso de erro, finaliza o carregamento
        if (event) {
          event.target.complete(); // Sinaliza ao infinite scroll que houve um erro
        }
        // TODO: Adicionar tratamento de erro para o usuário (ex: um Toast)
      }
    });
  }

  getMonthName(monthNumber: number): string {
    const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    return monthNames[monthNumber - 1]; // -1 porque arrays são baseados em 0
  }

  // Método para carregar unidades (existente)
  carregarUnidades(): void { // Adicionado void para clareza
    // Só carrega se a lista estiver vazia
    if (this.listaUnidades.length === 0) {
      const unidadesResult = this.gerenciaRegistroPontoService.listarUnidades();

      if (unidadesResult instanceof Observable) {
        unidadesResult.subscribe(data => {
          this.listaUnidades = data;
          this.listaUnidades.sort((a, b) => {
            const nomeA = a.nome.toUpperCase();
            const nomeB = b.nome.toUpperCase();

            if (nomeA < nomeB) {
              return -1; // 'a' vem antes de 'b'
            }
            if (nomeA > nomeB) {
              return 1; // 'b' vem antes de 'a'
            }
            return 0; // Nomes são iguais
          });
        }, error => {
          console.error('Erro ao carregar unidades:', error);
        });
      } else {
        this.listaUnidades = unidadesResult; // Para casos síncronos
      }
    }
  }


  gerenciarFrequencia(id_servidor: number, ano: number, mes: number, nome: string, estrutura: string) {
    console.log(id_servidor + ' ' + ano + ' ' + mes)
    this.router.navigate(['/aprova-registro-ponto'], {
      state: { idServidor: id_servidor, ano: ano, mes: mes, nome: nome, estrutura: estrutura }
    });
  }

  goBack() {
    this.navCtrl.navigateBack('/home');
  }
}