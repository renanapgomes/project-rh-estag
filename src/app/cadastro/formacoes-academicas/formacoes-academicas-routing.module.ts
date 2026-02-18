import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { FormacoesAcademicasPage } from './formacoes-academicas.page';

const routes: Routes = [
  {
    path: '',
    component: FormacoesAcademicasPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class FormacoesAcademicasPageRoutingModule {}
