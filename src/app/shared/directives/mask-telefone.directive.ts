import { Directive, HostListener, ElementRef } from '@angular/core';

@Directive({
  selector: '[appMaskTelefone]' // Seletor da diretiva
})
export class MaskTelefoneDirective {

  constructor(private el: ElementRef) {}

  @HostListener('input', ['$event']) onInputChange(event: InputEvent) {
    let valor = this.el.nativeElement.value;

    // Remove caracteres não numéricos
    valor = valor.replace(/\D/g, '');

    // Aplica a formatação de acordo com o comprimento do número
    if (valor.length <= 8) {
      valor = valor.replace(/(\d{4})(\d)/, '$1-$2');
    } else if (valor.length === 9) {
      valor = valor.replace(/(\d{5})(\d)/, '$1-$2');
    }


    this.el.nativeElement.value = valor.substring(0, 10);

    if (this.el.nativeElement.value !== valor) {
      event.stopPropagation();
    }
  }
}
