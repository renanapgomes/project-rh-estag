import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { SituacaoAcademicaPage } from './situacao-academica.page';

const routes: Routes = [
  {
    path: '',
    component: SituacaoAcademicaPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SituacaoAcademicaPageRoutingModule {}
