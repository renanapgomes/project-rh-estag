import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ParentesPage } from './parentes.page';

const routes: Routes = [
  {
    path: '',
    component: ParentesPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ParentesPageRoutingModule {}
