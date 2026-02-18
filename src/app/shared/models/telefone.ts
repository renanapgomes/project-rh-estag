export class Telefone {
   id?: number;
    ddiDdd?: string | number;
    numero?: string | number;
    tipo?: string; 
    principal?: string;
	
	atualizacaoBemSucedida?: boolean;
  
    getPrincipalAsString(): string {
      return this.principal ? 'Sim' : 'Não';
    }
  
    formatarNumeroDeTelefone(): string {
      const numeroComoString = typeof this.numero === 'number' ? this.numero.toString() : this.numero;
  
      if (typeof numeroComoString !== 'string' || (numeroComoString.length !== 8 && numeroComoString.length !== 9)) {
        return '';
      }
  
      if (numeroComoString.length === 8) {
        return `${numeroComoString.slice(0, 4)}-${numeroComoString.slice(4)}`;
      }
  
      if (numeroComoString.length === 9) {
        return `${numeroComoString.slice(0, 5)}-${numeroComoString.slice(5)}`;
      }
  
      return ''; 
    }

    formatarDddiDdd(): string {
      const ddiDddComoString = typeof this.ddiDdd === 'number' ? this.ddiDdd.toString() : this.ddiDdd;
  
      if (typeof ddiDddComoString !== 'string' || ddiDddComoString.length === 0) {
        return '';
      }
  
      return `(${ddiDddComoString})`;
    }
  }
  