import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-my-select',
  template: `
  <div class="custom-select">
  <label class="custom-label">{{ label }}</label>
  <select [(ngModel)]="selectedOption" (ngModelChange)="selectedOptionChange.emit(selectedOption)">
    <option *ngFor="let option of options" [value]="option">{{ option }}</option>
  </select>
</div>
  `,
  styleUrls: ['./my-select.component.scss']
})
export class MySelectComponent {
  @Input() label: string = '';
  @Input() options: string[] = [];
  @Input() selectedOption: string = '';

  @Output() selectedOptionChange = new EventEmitter<string>();
}
