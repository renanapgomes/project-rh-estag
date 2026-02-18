import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MySelectComponent } from './my-select-component';

const routes: Routes = [
  {
    path: 'my-select',
    component: MySelectComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MySelectRoutingModule {}
