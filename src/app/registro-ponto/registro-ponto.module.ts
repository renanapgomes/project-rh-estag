import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { RegistroPontoPageRoutingModule } from './registro-ponto-routing.module';

import { RegistroPontoPage } from './registro-ponto.page';
import { SharedModule } from '../shared/shared.module';


@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    RegistroPontoPageRoutingModule,
    SharedModule
  ],
  declarations: [RegistroPontoPage]
})
export class RegistroPontoPageModule {}
