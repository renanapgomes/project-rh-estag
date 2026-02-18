import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ParentesPageRoutingModule } from './parentes-routing.module';

import { ParentesPage } from './parentes.page';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ParentesPageRoutingModule,
    SharedModule
  ],
  declarations: [ParentesPage]
})
export class ParentesPageModule {}
