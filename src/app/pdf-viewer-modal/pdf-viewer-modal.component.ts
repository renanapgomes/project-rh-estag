// pdf-viewer-modal.component.ts

import { Component, Input, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-pdf-viewer-modal',
  templateUrl: './pdf-viewer-modal.component.html',
  styleUrls: ['./pdf-viewer-modal.component.scss'],
})
export class PdfViewerModalComponent implements OnInit {
  @Input() pdfUrl: string = '';
  safePdfUrl: SafeResourceUrl = '';

  constructor(private sanitizer: DomSanitizer, private modalController: ModalController) {}

  ngOnInit() {
    this.safePdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.pdfUrl);
  }

  closeModal() {
    
    this.modalController.dismiss();
  }
}
