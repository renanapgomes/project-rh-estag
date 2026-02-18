import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PdfViewerModalModule } from 'src/app/pdf-viewer-modal/pdf-viewer-modal.module';

import { IonicModule } from '@ionic/angular';

import { RelatoriosPageRoutingModule } from './relatorios-routing.module';

import { RelatoriosPage } from './relatorios.page';
import { SharedModule } from "../shared/shared.module";

@NgModule({
  imports: [
    CommonModule, PdfViewerModalModule,
    FormsModule,
    IonicModule,
    RelatoriosPageRoutingModule,
    SharedModule
],
  declarations: [RelatoriosPage]
})
export class RelatoriosPageModule {}
