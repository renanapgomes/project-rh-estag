import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { DadosProfissionaisPageRoutingModule } from './dados-profissionais-routing.module';

import { DadosProfissionaisPage } from './dados-profissionais.page';

import { SharedModule } from '../../shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    DadosProfissionaisPageRoutingModule,
    SharedModule
  ],
  declarations: [DadosProfissionaisPage]
})
export class DadosProfissionaisPageModule {}
