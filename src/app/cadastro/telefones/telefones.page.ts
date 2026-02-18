import { Component, OnInit } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  Validators
} from '@angular/forms';
import { NavController, AlertController } from '@ionic/angular';
import { TelefonesService } from 'src/app/services/telefones.service';
import { Telefone } from 'src/app/shared/models/telefone';

@Component({
  selector: 'app-telefones',
  templateUrl: './telefones.page.html',
  styleUrls: ['./telefones.page.scss'],
})
export class TelefonesPage implements OnInit {

  telefonesForm: FormGroup;
  telefones: Telefone[] = [];

  numerosAntigos: string[] = [];
  dddsAntigos: string[] = [];

  constructor(
    private fb: FormBuilder,
    private telefonesService: TelefonesService,
    private navCtrl: NavController,
    private alertController: AlertController
  ) {
    this.telefonesForm = this.fb.group({ telefones: this.fb.array([]) });
  }

  ngOnInit(): void {
    this.telefonesService.getTelefonesPorServidorId().subscribe({
      next: telefones => {
        console.table(telefones);
        this.inicializarFormulario(telefones);
      },
      error: err => console.error('Erro ao obter telefones:', err)
    });
  }

  private inicializarFormulario(telefonesData: any[]): void {
    const arr = this.telefonesArray;

    this.telefones = telefonesData.map((t, i) => {
      const tel = Object.assign(new Telefone(), t);

      tel.principal = tel.getPrincipalAsString();
      this.dddsAntigos[i] = tel.ddiDdd as string;
      this.numerosAntigos[i] = tel.numero as string;

      arr.push(this.criarFormGrupo(tel));
      return tel;
    });
  }

  private criarFormGrupo(tel: Telefone): FormGroup {
    const isEmerg = (tel.tipo || '').toLowerCase() === 'emergência';

    return this.fb.group({
      principal: [tel.principal],
      tipo: [tel.tipo],
      ddiDdd: [tel.ddiDdd, [Validators.required, Validators.minLength(2)]],
      numero: [tel.numero, [Validators.required, Validators.minLength(8)]],
      contatoEmergencia: [isEmerg ? 'Emergência' : null]
    });
  }

  get telefonesArray(): FormArray {
    return this.telefonesForm.get('telefones') as FormArray;
  }


  private algumaAlteracao(): boolean {
    return this.telefones.some((t, i) =>
      t.numero !== this.numerosAntigos[i] || t.ddiDdd !== this.dddsAntigos[i]);
  }

  async goBack(): Promise<void> {
    if (this.telefonesForm.dirty || this.algumaAlteracao()) {
      const alert = await this.alertController.create({
        header: 'Alterações não salvas',
        message: 'As alterações nos telefones não foram salvas. Deseja sair mesmo assim?',
        buttons: [
          { text: 'Cancelar', role: 'cancel', cssClass: 'secondary' },
          { text: 'Sair', handler: () => this.navCtrl.navigateBack('/cadastro') }
        ]
      });
      await alert.present();
    } else {
      this.navCtrl.navigateBack('/cadastro');
    }
  }


  private soNumeros(v: any): number {
    return parseInt(String(v || '').replace(/\D/g, ''), 10) || 0;
  }

  private getIdTipo(tipo: string): number {
    switch ((tipo || '').toLowerCase()) {
      case 'residencial': return 1;
      case 'celular': return 3;
      case 'emergência':
      case 'emergencia': return 4;
      default: return 3;
    }
  }


  onUpdate(formVal: any, idx: number): void {
    const idTipo = this.getIdTipo(formVal.tipo);

    const payload: any = {
      ddd: this.soNumeros(formVal.ddiDdd),
      numero: this.soNumeros(formVal.numero),
      idTipo
    };

    if (idTipo === 4) {

      payload.nmContatoEmergencia = formVal.contatoEmergencia || 'Emergência';

    }

    this.numerosAntigos[idx] = formVal.numero;
    this.dddsAntigos[idx] = formVal.ddiDdd;

    // this.telefonesService.atualizarTelefones(payload).subscribe({
    //   next: () => {
    //     console.log('Atualização bem-sucedida');
    //     this.telefones[idx].numero = formVal.numero;
    //     this.telefones[idx].ddiDdd = formVal.ddiDdd;
    //     this.telefones[idx].atualizacaoBemSucedida = true;
    //     this.alertSucesso();
    //   },
    //   error: err => console.error('Erro na atualização:', err)
    // });

    this.telefonesService.atualizarTelefones(payload).subscribe({
  next: () => {
    console.log('Atualização bem-sucedida');

    this.telefones[idx].numero = formVal.numero;
    this.telefones[idx].ddiDdd = formVal.ddiDdd;
    this.telefones[idx].atualizacaoBemSucedida = true;

    // Atualiza os valores antigos para refletir o novo estado
    this.numerosAntigos[idx] = formVal.numero;
    this.dddsAntigos[idx] = formVal.ddiDdd;

    // Marca como "sem alterações pendentes"
    this.telefonesArray.at(idx).markAsPristine();

    this.alertSucesso();
  },
  error: err => console.error('Erro na atualização:', err)
});

  }

  async confirmarAtualizacao(val: any, idx: number): Promise<void> {
    const grp = this.telefonesArray.at(idx);
    const idTipo = this.getIdTipo(val.tipo);

    const numAlter = this.soNumeros(val.numero) !== this.soNumeros(this.numerosAntigos[idx]);
    const dddAlter = this.soNumeros(val.ddiDdd) !== this.soNumeros(this.dddsAntigos[idx]);

    if (grp.valid && (grp.dirty || numAlter || dddAlter)) {
      const alert = await this.alertController.create({
        header: 'Confirmação',
        message: 'Você deseja salvar as alterações?',
        buttons: [
          { text: 'Cancelar', role: 'cancel', cssClass: 'secondary' },
          {
            text: 'Confirmar',
            handler: () => { setTimeout(() => this.onUpdate(val, idx), 100); return true; }
          }
        ]
      });
      await alert.present();
    } else {
      console.log('Nenhuma alteração a salvar.');
    }
  }

  private async alertSucesso(): Promise<void> {
    const a = await this.alertController.create({ header: 'Telefone salvo', buttons: ['OK'] });
    await a.present();
    setTimeout(() => a.dismiss(), 1500);
  }
}
