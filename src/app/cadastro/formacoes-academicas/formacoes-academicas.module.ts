import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { FormacoesAcademicasPageRoutingModule } from './formacoes-academicas-routing.module';

import { FormacoesAcademicasPage } from './formacoes-academicas.page';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    FormacoesAcademicasPageRoutingModule,
    SharedModule
  ],
  declarations: [FormacoesAcademicasPage]
})
export class FormacoesAcademicasPageModule {}
