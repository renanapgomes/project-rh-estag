import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { UnidadesDeServicoPage } from './unidades-de-servico.page';

const routes: Routes = [
  {
    path: '',
    component: UnidadesDeServicoPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UnidadesDeServicoPageRoutingModule {}
