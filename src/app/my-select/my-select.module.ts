import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MySelectComponent } from './my-select.component';
import { NgxSelectDropdownModule } from 'ngx-select-dropdown';

@NgModule({
    imports: [NgxSelectDropdownModule],
  declarations: [MySelectComponent],
  imports: [CommonModule, FormsModule],
  exports: [MySelectComponent]
})
export class MySelectModule {}
