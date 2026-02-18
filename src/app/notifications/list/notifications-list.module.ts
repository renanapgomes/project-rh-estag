import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { NotificationsListPage } from './notifications-list.page';
import { SharedModule } from 'src/app/shared/shared.module';
import { NotificationsListPageRoutingModule } from './notifications-list-routing.module';

@NgModule({
  declarations: [NotificationsListPage],
  imports: [
    CommonModule,
    IonicModule,
    SharedModule,
    NotificationsListPageRoutingModule
  ],
  exports: [NotificationsListPage]
})
export class NotificationsListPageModule {}