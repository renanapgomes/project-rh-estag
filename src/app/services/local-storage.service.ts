import { Injectable } from '@angular/core';
import axios from 'axios';
import { INTERN_ROLE_ID } from '../constants/roles';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Router } from '@angular/router';
import { AuthSyncService } from './auth-sync.service';

interface ValidarSessaoResponse {
  sid?: string;
  role: string;
  user?: {
    matricula?: string;
    id?: string;
    email?: string;
    [key: string]: any;
  };
}

@Injectable({
  providedIn: 'root'
})
export class LocalStorageService {
  logado: boolean = false;
  loggedIn: boolean = false;
  adminRole: boolean = false;

  private urlFreq = environment.pathRequest.sso;
  private urlFront = environment.pathRequest.frontendUrl;
  private readonly USER_KEY = 'auth-user';

  constructor(
    private http: HttpClient,
    private router: Router,
    private authSync: AuthSyncService
  ) {
    this.setupAuthSync();
  }

  private setupAuthSync() {
    this.authSync.onMessage((msg) => {
      if (msg.type === 'FORCE_LOGOUT' || msg.type === 'LOGOUT') {
        this.handleForceLogout();
      } else if (msg.type === 'UPDATE_USER' && msg.user) {
        console.log('Atualizando usuário em LocalStorageService:', msg.user);
        this.setUser(msg.user);
      }
    });
  }

  private handleForceLogout() {
    localStorage.removeItem('SID');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
    localStorage.removeItem('sessionId');
    localStorage.removeItem(this.USER_KEY);
    localStorage.removeItem('dd');
    this.loggedIn = false;
    this.logado = false;
    this.adminRole = false;
    this.router.navigate(['/login']);
  }

  isEstagiario() {
    return localStorage.getItem('role') === 'ESTAGIARIO';
  }

  isServidor() {
    return localStorage.getItem('role') === 'SERVIDOR';
  }

  private validarSessao() {
    this.http.get<ValidarSessaoResponse>(`${this.urlFreq}/validar-sessao`, {
      withCredentials: true
    }).subscribe({
      next: (res) => {
        if (res.sid) {
          const currentUserId = res.user?.matricula ||
                               res.user?.id ||
                               res.user?.email ||
                               res.sid;

          const previousUserId = localStorage.getItem('userId');

          if (previousUserId && previousUserId !== currentUserId) {
            console.log('Novo usuário detectado em validarSessao:', {
              currentUserId,
              previousUserId
            });
            this.authSync.sendNewUserLogin(res.user || { id: currentUserId });
          } else {
            localStorage.setItem('SID', res.sid);
            localStorage.setItem('role', res.role);
            localStorage.setItem('userId', currentUserId);
            localStorage.setItem('isLoggedIn', 'true');
            console.log('Sessão válida, userId atualizado:', currentUserId);
          }
        } else {
          console.log('Sessão inválida, redirecionando para login');
          this.router.navigate(['/login']);
        }
      },
      error: () => {
        console.error('Erro ao validar sessão');
        this.router.navigate(['/login']);
      }
    });
  }

  login(): void {
    localStorage.setItem('isLoggedIn', 'true');
    window.location.href = `${this.urlFreq}/usuario/login?returnUrl=${this.urlFront}/home`;
  }

  logout(): void {
    this.loggedIn = false;
    this.authSync.sendLogout();
    this.router.navigate(['/login']);
  }

  salvarDadosServidor(dadosServidor: any): void {
    localStorage.setItem('dd', JSON.stringify(dadosServidor));
    const userId = dadosServidor?.matricula ||
                   dadosServidor?.id ||
                   dadosServidor?.email ||
                   '';
    if (userId) {
      localStorage.setItem('userId', userId);
    }
    this.authSync.sendUpdateUser(dadosServidor);
  }

  obterDadosServidor(): any {
    const data = localStorage.getItem('dd');
    if (data !== null) {
      return JSON.parse(data);
    }
    return null;
  }

  existeChaveServidor(): boolean {
    return 'dd' in localStorage;
  }

  removerDadosServidor(): void {
    this.http.get(`${this.urlFreq}/usuario/logout`, { withCredentials: true }).subscribe({
      next: () => {
        localStorage.removeItem('SID');
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('role');
        localStorage.removeItem('userId');
        localStorage.removeItem('sessionId');
        localStorage.removeItem('auth-user');
        this.authSync.sendLogout();
        this.router.navigate(['/login']);
      },
      error: () => {
        localStorage.removeItem('SID');
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('role');
        localStorage.removeItem('userId');
        localStorage.removeItem('sessionId');
        localStorage.removeItem('auth-user');
        this.authSync.sendLogout();
        this.router.navigate(['/login']);
      }
    });
  }

  salvarAccessToken(accessToken: string): void {
    localStorage.setItem('at', accessToken);
  }

  obterAccessTokenGraph(): string {
    return 'Bearer ' + this.obterDadosServidor().atGraph;
  }

  obterAccessTokenApi() {
    return 'Bearer ' + this.obterDadosServidor().atApi;
  }

  limparLocalStorageExceto(prefixo: string): void {
    const chavesLocalStorage = Object.keys(localStorage);
    for (const chave of chavesLocalStorage) {
      if (!chave.startsWith(prefixo)) {
        localStorage.removeItem(chave);
      }
    }
  }

  obterGenero(): any {
    const data = localStorage.getItem('gn');
    if (data !== null) {
      return JSON.parse(data);
    }
    return null;
  }

  salvarGenero(generos: any): void {
    localStorage.setItem('ta', generos);
  }

  reset() {
    localStorage.clear();
    this.authSync.sendLogout();
  }

  async verificarAdmin(): Promise<boolean> {
    try {
      const dadosServidor = this.obterDadosServidor();
      if (!dadosServidor) {
        console.error('Dados do servidor não encontrados no Local Storage');
        return false;
      }

      const userId = dadosServidor.matricula;
      const accessToken = dadosServidor.atGraph;

      const atribuicoesRolesUsuario = await this.obterEAtribuirRolesUsuario(userId, accessToken);

      for (const atribuicao of atribuicoesRolesUsuario) {
        if (atribuicao.appRoleId === INTERN_ROLE_ID) {
          this.adminRole = true;
          return true;
        }
      }

      this.adminRole = false;
      return false;
    } catch (error) {
      console.error('Erro ao verificar se o usuário tem a role de admin:', error);
      return false;
    }
  }

  clear(): void {
    localStorage.clear();
    this.authSync.sendLogout();
  }

  async obterEAtribuirRolesUsuario(userId: string, accessToken: string): Promise<any[]> {
    try {
      const apiUrl = `https://graph.microsoft.com/v1.0/users/${userId}/appRoleAssignments`;
      const config = {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      };

      const response = await axios.get(apiUrl, config);
      const roles = response.data.value;
      localStorage.setItem('userRoles', JSON.stringify(roles));
      this.authSync.sendUpdateUser({ roles });
      return roles;
    } catch (error) {
      console.error('Erro ao recuperar atribuições de roles do usuário:', error);
      return [];
    }
  }

  loginInterno(): Promise<any> {
    const url = `${this.urlFreq}/login`;
    return this.http.post(url, {}).toPromise()
      .then((response) => {
        this.authSync.sendLogin(response);
        return { success: true };
      })
      .catch(error => {
        console.error('Erro ao chamar /login:', error);
        return { success: false };
      });
  }

  setUser(user: any) {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  getUser(): any | null {
    const data = localStorage.getItem(this.USER_KEY);
    return data ? JSON.parse(data) : null;
  }

  clearUser() {
    localStorage.removeItem(this.USER_KEY);
    this.authSync.sendLogout();
  }

  clearUserSilently() {
    localStorage.removeItem(this.USER_KEY);
  }
}