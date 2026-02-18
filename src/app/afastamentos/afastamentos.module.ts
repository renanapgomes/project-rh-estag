import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { AfastamentosPageRoutingModule } from './afastamentos-routing.module';

import { AfastamentosPage } from './afastamentos.page';

import { SharedModule } from '../shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    AfastamentosPageRoutingModule,
    SharedModule
  ],
  declarations: [AfastamentosPage]
})
export class AfastamentosPageModule {}
