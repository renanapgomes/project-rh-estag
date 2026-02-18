import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CargosPageRoutingModule } from './cargos-routing.module';

import { CargosPage } from './cargos.page';

import { SharedModule } from '../../shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CargosPageRoutingModule,
    SharedModule
  ],
  declarations: [CargosPage]
})
export class CargosPageModule {}
