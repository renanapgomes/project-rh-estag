import { NgModule } from '@angular/core';
import {CommonModule, DatePipe, NgOptimizedImage} from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CrachaPageRoutingModule } from './cracha-routing.module';

import { CrachaPage } from './cracha.page';
import { SharedModule } from '../shared/shared.module';

@NgModule({
    imports: [

        CommonModule,
        FormsModule,
        IonicModule,
        CrachaPageRoutingModule,
        NgOptimizedImage,
        SharedModule
    ],
  providers: [DatePipe],

  declarations: [CrachaPage]
})
export class CrachaPageModule {}
