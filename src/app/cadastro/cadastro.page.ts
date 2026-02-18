import { Component, OnInit } from '@angular/core';
import { DadosService } from '../services/dados.service';
import { CrachaService } from '../services/cracha.service';
import { Cracha } from '../shared/models/cracha.model';

@Component({
  selector: 'app-cadastro',
  templateUrl: './cadastro.page.html',
  styleUrls: ['./cadastro.page.scss'],
})
export class CadastroPage implements OnInit {

  dados: any = {};
  dadosCracha: Cracha = new Cracha();

  constructor(private dadosService: DadosService,private crachaService: CrachaService) { }

  ngOnInit() {
    this.carregarDadosCracha();
  }

    private carregarDadosCracha() {
    this.crachaService.getCrachaDadosPorServidorId().subscribe(
      (dadosCracha: Cracha) => {
        this.dadosCracha = dadosCracha;
      }
    );
  }
}
