import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { UnidadesDeServicoPageRoutingModule } from './unidades-de-servico-routing.module';

import { UnidadesDeServicoPage } from './unidades-de-servico.page';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    UnidadesDeServicoPageRoutingModule,
    SharedModule
  ],
  declarations: [UnidadesDeServicoPage]
})
export class UnidadesDeServicoPageModule {}
