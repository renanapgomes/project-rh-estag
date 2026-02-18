import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { TelefonesPageRoutingModule } from './telefones-routing.module';

import { TelefonesPage } from './telefones.page';
import { MaskTelefoneDirective } from 'src/app/shared/directives/mask-telefone.directive';
import { MaskDddDirective } from 'src/app/shared/directives/mask-ddd.directive';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    TelefonesPageRoutingModule,
    ReactiveFormsModule,
    SharedModule
  ],
  declarations: [TelefonesPage,MaskTelefoneDirective,MaskDddDirective]
})
export class TelefonesPageModule {}
