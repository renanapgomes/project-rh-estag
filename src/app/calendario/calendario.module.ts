import { LOCALE_ID, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CalendarioPageRoutingModule } from './calendario-routing.module';

import { CalendarioPage } from './calendario.page';
import { NgCalendarModule } from 'ionic7-calendar';

import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { HttpClientModule } from '@angular/common/http';
import { EventListComponent } from '../event-list/event-list.component';
import { SharedModule } from '../shared/shared.module';

registerLocaleData(localePt, 'pt-BR');

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CalendarioPageRoutingModule,
    NgCalendarModule,
    HttpClientModule,
    SharedModule
  ],
  declarations: [CalendarioPage,EventListComponent],
  providers: [{ provide: LOCALE_ID, useValue: 'pt-BR'}],
})
export class CalendarioPageModule {}
