import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CrachaPage } from './cracha.page';

const routes: Routes = [
  {
    path: '',
    component: CrachaPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CrachaPageRoutingModule {}
