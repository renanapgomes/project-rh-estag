import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ModalSituacaoPage } from './modal-situacao.page';

const routes: Routes = [
  {
    path: '',
    component: ModalSituacaoPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ModalSituacaoPageRoutingModule {}
