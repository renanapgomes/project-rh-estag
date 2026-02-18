import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { GerenciaRegistroPontoPageRoutingModule } from './gerencia-registro-ponto-routing.module';

import { GerenciaRegistroPontoPage } from './gerencia-registro-ponto.page';
import { SharedModule } from '../shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    GerenciaRegistroPontoPageRoutingModule,
    SharedModule
  ],
  declarations: [GerenciaRegistroPontoPage]
})
export class GerenciaRegistroPontoPageModule {}
