import { Component, OnInit } from '@angular/core';
import { ModalController, ToastController } from '@ionic/angular';
import { RequerimentoAfastamentoService } from 'src/app/services/requerimento-afastamento.service';

@Component({
  selector: 'app-upload-modal',
  templateUrl: './upload-modal.page.html',
  styleUrls: ['./upload-modal.page.scss'],
})
export class UploadModalPage implements OnInit {

  selectedFile: File | null = null;;

  constructor(
    private modalController: ModalController,
    private requerimentoService: RequerimentoAfastamentoService,
    private toastController: ToastController
  ) { }

  ngOnInit() {
  }

  

  async onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
    const maxSizeInBytes = 1048576; // 1MB

    if (this.selectedFile) {
      if (this.selectedFile.type !== 'application/pdf') {
        this.selectedFile = null;
        event.target.value = '';
        alert('Somente arquivos PDF são permitidos.');
        return;
      }

      if (this.selectedFile.size > maxSizeInBytes) {
        await this.exibirMensagem('O arquivo excede o limite de 1MB.', 'danger');
        this.selectedFile = null;
        event.target.value = '';
        return;
      }
    }
  }


  anexarDocumento() {
    if (this.selectedFile) {
      const nomeArquivo = this.selectedFile.name;
      const tamanhoArquivo = this.selectedFile.size;

      this.dismissModal({
        nomeArquivo,
        tamanhoArquivo,
        arquivo: this.selectedFile
      });
    }
  }

  async exibirMensagem(mensagem: string, cor: string) {
    const toast = await this.toastController.create({
      message: mensagem,
      duration: 4000,
      position: 'bottom',
      color: cor
    });
    await toast.present();
  }

  dismissModal(data?: any) {
    this.modalController.dismiss(data);
  }

}
