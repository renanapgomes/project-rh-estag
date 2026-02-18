import { Component } from '@angular/core';
import { RelatoriosService } from 'src/app/services/relatorios.service';
import { ModalController } from '@ionic/angular';
import { PdfViewerModalComponent } from 'src/app/pdf-viewer-modal/pdf-viewer-modal.component';

@Component({
  selector: 'app-relatorios',
  templateUrl: './relatorios.page.html',
  styleUrls: ['./relatorios.page.scss'],
})
export class RelatoriosPage {
  selectedAno?: number;
  selectedMes?: number;
  anosDisponiveis: number[] = [];
  mesesDisponiveis: number[] = [];
  anosMesesDisponiveis: any[] = [];
  errorMensagem?: string;
 

  constructor(
    private relatoriosService: RelatoriosService,
    private modalController: ModalController
  ) { }

  ngOnInit() {
    this.carregarAnosMesesDisponiveis();
  }

  private carregarAnosMesesDisponiveis() {
    this.relatoriosService.getAnosMeses().subscribe(
      data => {
        this.anosMesesDisponiveis = data;
        let anos = new Set<number>();
        data.forEach(item => anos.add(item.ano));
        this.anosDisponiveis = Array.from(anos).sort();
      },
      error => {
        console.error('Erro ao carregar anos e meses:', error);
      }
    );
  }
  private obterMesesDisponiveis(anoSelecionado: number): number[] {
    return this.anosMesesDisponiveis
      .filter(item => item.ano.toString() === anoSelecionado)
      .map(item => item.mes.toString());
  }

  onAnoChange() {
    this.selectedMes = 0;
    if (this.selectedAno) {
      this.mesesDisponiveis = this.obterMesesDisponiveis(this.selectedAno);
    } else {
      this.mesesDisponiveis = [];
    }
  }

  downloadPDF() {
    if (this.selectedAno && this.selectedMes) {
      const ano = this.selectedAno;
      const mes = this.selectedMes;

      this.errorMensagem = '';
      this.relatoriosService.getHoleritePDF( ano, mes, true).subscribe(
        (data: ArrayBuffer) => {
          const blob = new Blob([data], { type: 'application/pdf' });
          const url = window.URL.createObjectURL(blob);
          window.open(url, '_blank');
        },
        (error) => {
          this.errorMensagem = 'Erro ao baixar o PDF.';
          console.error('Erro ao baixar o PDF:', error);
        }
      );
    } else {
      this.errorMensagem = 'Selecione um ano e um mês antes de baixar o PDF.';
    }
  }
 
  async visualizarPDF() {
    if (this.selectedAno && this.selectedMes) {
      const ano = this.selectedAno;
      const mes = this.selectedMes;

      this.errorMensagem = '';
      this.relatoriosService.getHoleritePDF( ano, mes, true).subscribe(
        (data: ArrayBuffer) => {
          const blob = new Blob([data], { type: 'application/pdf' });
          const url = window.URL.createObjectURL(blob);
          this.openPdfViewerModal(url);
        },
        (error) => {
          this.errorMensagem = 'Erro ao visualizar o PDF.';
          console.error('Erro ao visualizar o PDF:', error);
        }
      );
    } else {
      this.errorMensagem = 'Selecione um ano e um mês antes de visualizar o PDF.';
    }
  }
  private async openPdfViewerModal(pdfUrl: string) {
    if (!pdfUrl) {
      console.error('A URL do PDF não é válida:', pdfUrl);
      return;
    }

    try {
      console.log('URL:', pdfUrl);
      const modal = await this.modalController.create({
        component: PdfViewerModalComponent,
        componentProps: {
          pdfUrl: pdfUrl,
        },
      });

      await modal.present();
    } catch (error) {
      console.error('Erro ao abrir o modal do visualizador de PDF:', error);
    }
  }
}
