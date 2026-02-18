import { ChangeDetectorRef, Component, OnInit,HostBinding,NgZone } from '@angular/core';
import { NavController,AlertController } from '@ionic/angular';
import { SituacaoAcademica } from '../shared/models/situacao-academica.model';
import { SituacaoAcademicaService } from '../services/situacao-academica.service';
import { ModalController } from '@ionic/angular';
import { ModalSituacaoComponent } from 'src/app/situacao-academica/modal-situacao/modal-situacao.component';
import { PdfViewerModalComponent } from 'src/app/pdf-viewer-modal/pdf-viewer-modal.component';

@Component({
  selector: 'app-situacao-academica',
  templateUrl: './situacao-academica.page.html',
  styleUrls: ['./situacao-academica.page.scss'],
})
export class SituacaoAcademicaPage implements OnInit {  
   showActionButton: boolean = false;

  toggleActionButton() {
    this.showActionButton = !this.showActionButton;
  }

  @HostBinding('class.mobile-view') isMobileView: boolean;
    situacoesAcademicaLista: SituacaoAcademica[] = [];
    situacoesAcademicas: SituacaoAcademica[] = []
    filtro: string = '';
    dataAtual: Date = new Date();
    
    isMobile = false;

    checkIfMobile() {
      this.isMobile = window.innerWidth <= 768; 
    }
  
    constructor(private situacaoAcademicaService: SituacaoAcademicaService,
      private alertController: AlertController,private modalController: ModalController,
      private changeDetectorRef: ChangeDetectorRef,
      private ngZone: NgZone) { 
        this.isMobileView = window.innerWidth <= 768; 
        this.situacoesAcademicaLista = [...this.situacoesAcademicaLista];
        window.onresize = () => {
          this.isMobileView = window.innerWidth <= 768;
          this.changeDetectorRef.detectChanges();
        };
  
    }

    
  async exibirCaixaConfirmacao() {
    const alert = await this.alertController.create({
      header: 'Confirmação',
      message: 'Sua mensagem de confirmação aqui.',
      buttons: ['OK']
    });
  
    await alert.present();
  }

  ngOnInit() {
    this.checkIfMobile();
      window.addEventListener('resize', () => this.checkIfMobile());
    this.carregarEAfiltrarSituacaoAcademica();
  }

  carregarEAfiltrarSituacaoAcademica() {
    this.situacaoAcademicaService.carregarSituacoesAcademicasComDocumentos()
      .subscribe(situacoesAcademicas => {
        this.situacoesAcademicaLista = situacoesAcademicas;
        
        this.atualizarAfastamentosFiltrados();
      });
      this.changeDetectorRef.detectChanges();
  }

  onFileChange(event: any) {
    const fileInput = event.target; 
    const file = fileInput.files?.[0];    
    if (file) {
      if (file.type.startsWith('text/')) {
        const reader = new FileReader();
        reader.onload = () => {
          const fileContent = reader.result as string;
        };
        reader.readAsText(file);
      }
    }
  }

  atualizarAfastamentosFiltrados() {
    this.situacoesAcademicas = this.situacoesAcademicaLista
    this.changeDetectorRef.detectChanges();
  }


  async apresentarSucesso(mensagem: string) {
    const alert = await this.alertController.create({
      header: 'Sucesso!',
      message: mensagem,
      buttons: [{
        text: 'OK',
        handler: () => {
          this.carregarEAfiltrarSituacaoAcademica();
        }
      }]
    });

    await alert.present();
  }

  async alterarSituacaoAcademica(situacaoAcademica: SituacaoAcademica) {
    try {
      const idArquivo = parseInt(situacaoAcademica.documento as string, 10);
      const arquivo = await this.situacaoAcademicaService.getArquivoPorIdDocumento(idArquivo).toPromise();
      situacaoAcademica.titulo = 'Alterar Situação Acadêmica';
      const modal = await this.modalController.create({
        component: ModalSituacaoComponent,
        componentProps: {
          semestre: situacaoAcademica.semestre,
          formacao: situacaoAcademica.idFormacaoAcademica,
          nomeArquivo: arquivo?.name, 
          titulo: situacaoAcademica.titulo,
          modoOperacao: 'alterar',
          idSituacao: situacaoAcademica.id,
          idDocumento: parseInt(situacaoAcademica.documento as string, 10),
          arquivo: arquivo 
        },
        mode: 'modal' as any,
      });
      modal.onWillDismiss().then((result) => {
        setTimeout(() => {
          this.carregarEAfiltrarSituacaoAcademica();
        }, 1000);
        if (result.data && result.data.situacaoAcademicaIncluida) {
            this.onSituacaoAcademicaIncluida();
          }
        });
      await modal.present();     
    } catch (error) {
      console.error('Erro ao abrir o modal:', error);
    }

  }
    
  onSituacaoAcademicaIncluida() {
    this.carregarEAfiltrarSituacaoAcademica();
  }

  async salvarSituacao() {
    try {
      const modal = await this.modalController.create({
        component: ModalSituacaoComponent,
        componentProps: {
          titulo: 'Inserir Situação Acadêmica',
          modoOperacao: 'salvar',
        },
        mode: 'modal' as any,
      });
      modal.onWillDismiss().then((result) => {
        this.carregarEAfiltrarSituacaoAcademica();
      if (result.data && result.data.situacaoAcademicaIncluida) {
          this.onSituacaoAcademicaIncluida();
          setTimeout(() => {
            this.carregarEAfiltrarSituacaoAcademica();
            this.exibirCaixaConfirmacao(); 
          }, 2000);
        }
      });
      setTimeout(() => {
        this.carregarEAfiltrarSituacaoAcademica();
      }, 2000);
      await modal.present();
      setTimeout(() => {
        this.carregarEAfiltrarSituacaoAcademica();
      }, 2000);
    } catch (error) {
      console.error('Erro ao abrir o modal:', error);
    } 
  }

  async removerItem(situacaoAcademica: any) {
    const alert = await this.alertController.create({
      header: 'Confirmar Exclusão',
      message: 'Tem certeza de que deseja remover esta situação acadêmica?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {
            console.log('Exclusão cancelada');
          }
        },
        {
          text: 'Confirmar',
          handler: () => {
            this.situacaoAcademicaService.excluirSituacao(situacaoAcademica.id).subscribe(() => {
              this.apresentarSucesso('Excluido  com sucesso!');  
              this.ngZone.run(() => {
                this.carregarEAfiltrarSituacaoAcademica();
                this.changeDetectorRef.detectChanges(); 
              });
            });           
          }
        }
      ]
    });
    setTimeout(() => {
      this.carregarEAfiltrarSituacaoAcademica();
    }, 2000);
    await alert.present();
    setTimeout(() => {
      this.carregarEAfiltrarSituacaoAcademica();
    }, 2000);
  }

  async openPdfViewerModal(situacaoAcademica: SituacaoAcademica) {
    try {      
      const idArquivo = parseInt(situacaoAcademica.documento as string, 10);
      const documento = await this.situacaoAcademicaService.getArquivoPorIdDocumento(idArquivo, true).toPromise();
      if (documento) {
        const modal = await this.modalController.create({
          component: PdfViewerModalComponent,
          componentProps: {
            pdfUrl: URL.createObjectURL(documento), 
          },
        });
        await modal.present();
      } else {
        console.warn('Documento não encontrado.');
      }
    } catch (error) {
      console.error('Erro ao abrir o modal do visualizador de PDF:', error);
    }
  }

  removerItem2(item: SituacaoAcademica) {
    const index = this.situacoesAcademicaLista.indexOf(item);
    if (index > -1) {
      this.situacoesAcademicaLista.splice(index, 1);
    }
  }

  aplicarFiltro() {
    const sitAcademicas = this.situacoesAcademicaLista
    const formatarData = (data: Date) => {
      const dia = data.getDate().toString().padStart(2, '0');
      const mes = (data.getMonth() + 1).toString().padStart(2, '0');
      const ano = data.getFullYear();
      return `${dia}/${mes}/${ano}`;
    };

    this.situacoesAcademicas = sitAcademicas.filter(situacaoAcademica =>
      situacaoAcademica.semestre!.toString().includes(this.filtro.toLowerCase()) ||
      situacaoAcademica.situacao!.toLowerCase().includes(this.filtro.toLowerCase()) ||
      formatarData(new Date(situacaoAcademica.dataEnvio!)).includes(this.filtro) ||
      formatarData(new Date(situacaoAcademica.dataHomologado!)).includes(this.filtro) ||
      situacaoAcademica.documento!.toLowerCase().includes(this.filtro.toLowerCase())
    );

    this.changeDetectorRef.detectChanges();
    console.log(this.filtro);
  }
}

