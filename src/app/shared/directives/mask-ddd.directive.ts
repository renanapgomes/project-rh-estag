import { Directive, HostListener, ElementRef } from '@angular/core';

@Directive({
  selector: '[appMaskDdd]' // Seletor da diretiva
})
export class MaskDddDirective {

  constructor(private el: ElementRef) {}

  @HostListener('input', ['$event']) onInputChange(event: InputEvent) {
    const isBackspace = event.inputType === 'deleteContentBackward';
    
    let valor = this.el.nativeElement.value;
    valor = valor.replace(/\D/g, '');
    
    if (isBackspace && valor.length) {
      valor = valor.substring(0, valor.length - 1);
    }
    
    if (valor.length === 1) {
      valor = '(' + valor + ')';
    } else if (valor.length === 2) {
      valor = '(' + valor + ')';
    } else if (valor.length > 2) {
      valor = '(' + valor.substring(0, 2) + ')';
    }

    this.el.nativeElement.value = valor;
  }
}
