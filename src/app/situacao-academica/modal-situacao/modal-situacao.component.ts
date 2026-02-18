import { Component, Input, OnInit, ElementRef, ViewChild, EventEmitter, Output } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ModalController,  NavController } from '@ionic/angular';
import { SituacaoAcademicaService } from 'src/app/services/situacao-academica.service';
import { FormacoesAcademicasService } from 'src/app/services/formacoes-academicas.service';
import { FormacaoAcademica } from 'src/app/shared/models/formacao-academica';
import { SituacaoAcademica } from 'src/app/shared/models/situacao-academica.model';
import { AlertController } from '@ionic/angular';

@Component({
  selector: 'app-modal-situacao',
  templateUrl: './modal-situacao.page.html',
  styleUrls: ['./modal-situacao.page.scss'],
})
export class ModalSituacaoComponent implements OnInit {

  @ViewChild('fileInput', { static: false }) fileInput?: ElementRef;
  @Input() pdfUrl: string = '';
  safePdfUrl: SafeResourceUrl = '';
  semestre?: string;
  formacao?: number;
  arquivoNome?: string;
  nomeArquivo?: string;
  titulo?: string;
  modoOperacao?: string;

  idSituacao?: number;
  idDocumento?: number;

  semestreValido: boolean = true;
  arquivoValido: boolean = true;

  @Output() situacaoAcademicaIncluida: EventEmitter<void> = new EventEmitter<void>();

  constructor(
    private situacaoAcademicaService: SituacaoAcademicaService,
    private sanitizer: DomSanitizer,
    private alertController: AlertController,
    private modalController: ModalController,
    private navCtrl: NavController, 
    private formacoesAcademicasService: FormacoesAcademicasService
  ) {}

  ngOnInit() {
    this.safePdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.pdfUrl);
  }

  arquivoModificado: boolean = false;

  async apresentarSucesso(mensagem: string) {
    const alert = await this.alertController.create({
      header: 'Sucesso!',
      message: mensagem,
      buttons: [{
        text: 'OK',
        handler: () => {
          this.navCtrl.navigateBack('/situacao-academica');
        }
      }]
    });

    

   

  
    await alert.present();
  }


  async apresentarErro(mensagem: string) {
    const alert = await this.alertController.create({
      header: 'Erro!',
      message: mensagem,
      buttons: [{
        text: 'OK',
       
      }]
    });

    

   

  
    await alert.present();
  }

  async exibirCaixaConfirmacao() {
    const alert = await this.alertController.create({
      header: 'Confirmação',
      message: 'Sua mensagem de confirmação aqui.',
      buttons: ['OK']
    });
  
    await alert.present();
  }

  selecionarArquivo() {
    const fileInput = this.fileInput?.nativeElement;
    const selectedFile = fileInput.files && fileInput.files.length > 0 ? fileInput.files[0] : null;
  
    if (selectedFile) {
      const fileName = selectedFile.name.toLowerCase();
      const isPdf = fileName.endsWith('.pdf');
  
      if (isPdf) {
        this.nomeArquivo = fileName;
        this.arquivoModificado = true;
      } else {
        this.apresentarErro('Por favor, selecione um arquivo PDF.');
        this.nomeArquivo = ''; // Limpar o campo nomeArquivo
        this.arquivoModificado = false; // Sinalizar que o arquivo não foi modificado
      }
    }
  }
  

  salvarSituacao() {

     this.semestreValido = !!this.semestre && /^[0-9]+$/.test(this.semestre) && parseInt(this.semestre as string, 10) > 0 && parseInt(this.semestre as string, 10) < 21;
            this.semestreValido = !!this.semestre && /^[0-9]+$/.test(this.semestre) && parseInt(this.semestre as string, 10) > 0 && parseInt(this.semestre as string, 10) < 21;



    this.arquivoValido = !!this.nomeArquivo;

    if (this.semestreValido && this.arquivoValido) {
      if (this.fileInput && this.fileInput.nativeElement.files && this.fileInput.nativeElement.files.length > 0) {
        const semestre = parseInt(this.semestre as string, 10);
        const arquivo = this.fileInput.nativeElement.files[0];

       
        this.formacoesAcademicasService.getFormacoesAcademicasPorServidorId()
          .subscribe(formacoes => {
           
            const formacaoPrincipal = formacoes.find(formacao => formacao.principal);

            if (formacaoPrincipal) {
              console.log("formacao principal:",formacaoPrincipal.principal)
            
             
             
              
              this.situacaoAcademicaService.incluirSituacaoAcademicaComDocumento(
                
                {  idFormacaoAcademica: formacaoPrincipal.idFormacao, semestre } as SituacaoAcademica,
                arquivo
               
              ).subscribe(() => {
                
                this.situacaoAcademicaIncluida.emit();

                 this.apresentarSucesso('Inserido  com sucesso!'); 

                this.closeModal();
              }, error => {
                console.error('Erro ao incluir situação acadêmica:', error);
              });
            } else {
              console.error('Nenhuma formação acadêmica principal encontrada.');
            }
          });

      } else {
        console.error('Nenhum arquivo selecionado para upload.');
      }
    } else {
      console.error('Semestre inválido ou arquivo inválido.');
    }
  }

  async alterarSituacao() {

    this.semestreValido = !!this.semestre && /^[0-9]+$/.test(this.semestre) && parseInt(this.semestre as string, 10) > 0 && parseInt(this.semestre as string, 10) < 21;

         this.semestreValido = !!this.semestre && /^[0-9]+$/.test(this.semestre) && parseInt(this.semestre as string, 10) > 0 && parseInt(this.semestre as string, 10) < 21;



    this.arquivoValido = !!this.nomeArquivo;
  
    if (this.semestreValido) {
      try {
        const situacaoAcademica: SituacaoAcademica = {
          idFormacaoAcademica: this.formacao!,
          semestre: parseInt(this.semestre as string, 10),
          idDocumento: this.idDocumento,
        };
        
       
        if (this.arquivoModificado) { 
          const arquivo: File = this.fileInput?.nativeElement.files?.[0];
  
          if (arquivo) {
           
            await this.situacaoAcademicaService.alterarSituacaoAcademicaComDocumento(
              
              this.idSituacao!,
              situacaoAcademica,
              arquivo
            );
          } else {
            console.error('Nenhum arquivo selecionado para upload.');
          }
        } else {
          
          await this.situacaoAcademicaService.alterarSituacaoAcademica(
         
            this.idSituacao!,
            situacaoAcademica
          );
        }
  
        this.apresentarSucesso('Alterado com sucesso!'); 
        this.situacaoAcademicaIncluida.emit();
        this.closeModal();
      } catch (error) {
        console.error('Erro ao alterar situação acadêmica:', error);
      }
    } else {
      console.error('Semestre inválido ou arquivo inválido.');
    }
  }


  closeModal() {
    this.modalController.dismiss();
  }
}
