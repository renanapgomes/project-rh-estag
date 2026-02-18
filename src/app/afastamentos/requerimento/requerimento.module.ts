import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { RequerimentoPageRoutingModule } from './requerimento-routing.module';

import { RequerimentoPage } from './requerimento.page';

import { SharedModule } from '../../shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    RequerimentoPageRoutingModule,
    SharedModule
  ],
  declarations: [RequerimentoPage]
})
export class RequerimentoPageModule {}
