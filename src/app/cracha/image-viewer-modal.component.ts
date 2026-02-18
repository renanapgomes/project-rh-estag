import { Component, Input } from '@angular/core';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-image-viewer-modal',
  template: `
    
  `,
})
export class ImageViewerModalComponent {
  @Input() imageUrl: string = '';

  constructor(private modalController: ModalController) { }

  fecharModal() {
    this.modalController.dismiss();
  }
}
