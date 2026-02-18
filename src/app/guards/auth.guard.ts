import { Injectable } from '@angular/core';
import {
  CanActivate,
  Router,
  UrlTree,ActivatedRouteSnapshot, RouterStateSnapshot
} from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  
  private apiUrl =  environment.pathRequest.apiUrlEstagiario;

  constructor(private http: HttpClient, private router: Router ) {}

  canActivate(route: ActivatedRouteSnapshot, // <-- AQUI é onde eles são fornecidos como argumentos
    state: RouterStateSnapshot  ): Observable<boolean | UrlTree> {

    const targetUrl = state.url;
    console.log('Tentando acessar a URL:', targetUrl);
    const isLoggedIn = localStorage.getItem('isLoggedIn');
  
    if (isLoggedIn == 'true' || targetUrl == '/gerencia-registro-ponto') {
      return this.http.get<{ sid?: string }>(`${this.apiUrl}/validar-sessao`, {
        withCredentials: true
      }).pipe(
        map(res => {
          if (res.sid) {
            localStorage.setItem('SID', res.sid);
            return true;
          } else {
            return this.router.parseUrl('/login');
          }
        }),
        catchError(() => {
          return of(this.router.parseUrl('/login'));
        })
      );
    } else {
      return of(this.router.parseUrl('/login'));
    }
  }  
}
