// modal-situacao.module.ts


import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { ModalSituacaoComponent } from './modal-situacao.component';
import { FormsModule } from '@angular/forms';
@NgModule({
  declarations: [ModalSituacaoComponent ],
  imports: [CommonModule, IonicModule,FormsModule],
})
export class ModalSituacaoPageModule {}
