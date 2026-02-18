import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { AprovaRegistroPontoPage } from './aprova-registro-ponto.page';

const routes: Routes = [
  {
    path: '',
    component: AprovaRegistroPontoPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AprovaRegistroPontoPageRoutingModule {}
