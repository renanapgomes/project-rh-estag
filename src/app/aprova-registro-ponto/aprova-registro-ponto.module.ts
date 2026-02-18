import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { AprovaRegistroPontoPageRoutingModule } from './aprova-registro-ponto-routing.module';

import { AprovaRegistroPontoPage } from './aprova-registro-ponto.page';
import { PreencherCamposModalComponent } from './preencher-campos-modal/preencher-campos-modal.component'; // <-- O caminho correto

import { SharedModule } from '../shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    AprovaRegistroPontoPageRoutingModule,
    SharedModule
  ],
  declarations: [AprovaRegistroPontoPage,PreencherCamposModalComponent ]
})
export class AprovaRegistroPontoPageModule {}
