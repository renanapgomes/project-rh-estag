import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { LocalStorageService } from '../services/local-storage.service';

@Injectable({
  providedIn: 'root'
})
export class AzureLoginGuard implements CanActivate {

  constructor(private localStorageService: LocalStorageService, private router: Router) {}

  async canActivate(): Promise<boolean> {
   
   
    if (this.localStorageService.obterDadosServidor()) {
     
      const isAdmin = await this.localStorageService.verificarAdmin();

      if (isAdmin) {
        console.log("Usuário possui permissões de estagiário");
        return true;
      } else {
        console.log("Usuário sem permissões permissões de estagiário")
        this.router.navigate(['/pagina-de-erro']); 
        return false; 
      }
    } else {
    
      this.router.navigate(['/login']); 
      return false; 
    }
  }

  async isAuthenticated(): Promise<boolean> {
    try {
      const dadosServidor = await this.localStorageService.obterDadosServidor();
     
      if (dadosServidor) {
        const isAdmin = await this.localStorageService.verificarAdmin();
     
        return isAdmin;
      } else {
      
        this.router.navigate(['/login']);
        return false;
      }
    } catch (error) {
      console.error("Erro ao verificar autenticação:", error);
      this.router.navigate(['/pagina-de-erro']);
      return false;
    }
  }
}
