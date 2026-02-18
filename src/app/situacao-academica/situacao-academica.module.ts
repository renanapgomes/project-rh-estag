import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { SituacaoAcademicaPageRoutingModule } from './situacao-academica-routing.module';

import { SituacaoAcademicaPage } from './situacao-academica.page';
import { ModalSituacaoPageModule } from 'src/app/situacao-academica/modal-situacao/modal-situacao.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    SituacaoAcademicaPageRoutingModule
  ],
  exports: [ModalSituacaoPageModule],  
  declarations: [SituacaoAcademicaPage]
})
export class SituacaoAcademicaPageModule {}
