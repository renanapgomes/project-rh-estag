import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { CrachaService } from '../services/cracha.service';
import { Cracha } from '../shared/models/cracha.model';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
  private apiUrl = environment.pathRequest.apiUrlEstagiario;
  dadosCracha: Cracha = new Cracha();

  constructor(
    private http: HttpClient,
    private router: Router,
    private crachaService: CrachaService
  ) {}

  ngOnInit(): void {
    this.validarSessao();
  }

  validarSessao() {
    this.http
      .get<{ sid?: string; role: string }>(`${this.apiUrl}/validar-sessao`, {
        withCredentials: true,
      })
      .subscribe({
        next: (res) => {
          if (res.sid) {
            localStorage.setItem('SID', res.sid);
            localStorage.setItem('role', res.role);
            localStorage.setItem('isLoggedIn', 'true');
            console.log('Sessão válida');
            this.carregarDadosCracha();
          } else {
            console.log('Sessão inválida, redirecionando para login');
            this.router.navigate(['/login']);
          }
        },
        error: (err) => {
          console.error('Erro ao validar sessão:', err);
          this.router.navigate(['/login']);
        },
      });
  }

  private carregarDadosCracha() {
    this.crachaService.getCrachaDadosPorServidorId().subscribe({
      next: (dadosCracha: Cracha) => {
        this.dadosCracha = dadosCracha;
        console.log('Dados do crachá carregados:', dadosCracha);
      },
      error: (err) => {
        console.error('Erro ao carregar dados do crachá:', err);
      }
    });
  }

  abrirNotificacoes() {
    this.router.navigate(['/notifications-list']);
  }
}