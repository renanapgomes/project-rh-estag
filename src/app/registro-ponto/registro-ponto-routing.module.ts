import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { RegistroPontoPage } from './registro-ponto.page';

const routes: Routes = [
  {
    path: '',
    component: RegistroPontoPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RegistroPontoPageRoutingModule {}
