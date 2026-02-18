import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { RequerimentoPage } from './requerimento.page';

const routes: Routes = [
  {
    path: '',
    component: RequerimentoPage
  },  {
    path: 'upload-modal',
    loadChildren: () => import('./upload-modal/upload-modal.module').then( m => m.UploadModalPageModule)
  }

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RequerimentoPageRoutingModule {}
