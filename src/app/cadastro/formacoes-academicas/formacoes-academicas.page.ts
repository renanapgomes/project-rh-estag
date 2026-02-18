import { Component, OnInit } from '@angular/core';
import { NavController } from '@ionic/angular';
import { FormacoesAcademicasService } from 'src/app/services/formacoes-academicas.service';
import { FormacaoAcademica } from 'src/app/shared/models/formacao-academica';

@Component({
  selector: 'app-formacoes-academicas',
  templateUrl: './formacoes-academicas.page.html',
  styleUrls: ['./formacoes-academicas.page.scss'],
})
export class FormacoesAcademicasPage implements OnInit {

  formacoesAcademicas: FormacaoAcademica[] = []

  constructor(private formacaoService: FormacoesAcademicasService,private navCtrl: NavController) { }

  ngOnInit() {
    
    this.formacaoService.getFormacoesAcademicasPorServidorId().subscribe(
      (dados: any[]) => {
        this.formacoesAcademicas = dados.map(dado => Object.assign(new FormacaoAcademica(), dado));
        this.formacoesAcademicas = this.formacoesAcademicas.map(fa => {
          fa.formatNivelFormacao();
          return fa;
        }); // Trata a resposta como um objeto único
      },
      error => {
        console.error('Erro ao obter dados:', error);
      }
    );
  }

  goBack() {
    this.navCtrl.navigateBack('/cadastro');
  }

}
