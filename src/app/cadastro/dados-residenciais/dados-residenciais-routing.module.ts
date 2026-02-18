import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { DadosResidenciaisPage } from './dados-residenciais.page';

const routes: Routes = [
  {
    path: '',
    component: DadosResidenciaisPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DadosResidenciaisPageRoutingModule {}
