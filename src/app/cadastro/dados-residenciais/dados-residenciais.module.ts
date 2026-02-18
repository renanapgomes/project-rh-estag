import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { DadosResidenciaisPageRoutingModule } from './dados-residenciais-routing.module';

import { DadosResidenciaisPage } from './dados-residenciais.page';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    DadosResidenciaisPageRoutingModule,
    SharedModule
  ],
  declarations: [DadosResidenciaisPage]
})
export class DadosResidenciaisPageModule {}
