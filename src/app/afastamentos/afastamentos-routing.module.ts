import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { AfastamentosPage } from './afastamentos.page';

const routes: Routes = [
  {
    path: '',
    component: AfastamentosPage
  },
  {
    path: 'requerimento',
    loadChildren: () => import('./requerimento/requerimento.module').then( m => m.RequerimentoPageModule)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AfastamentosPageRoutingModule {}
