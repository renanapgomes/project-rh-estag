import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NavController } from '@ionic/angular';
import { EmailsService } from 'src/app/services/emails.service';
import { Email } from 'src/app/shared/models/email';
import { AlertController,IonIcon } from '@ionic/angular';



@Component({
  selector: 'app-emails',
  templateUrl: './emails.page.html',
  styleUrls: ['./emails.page.scss'],
})
export class EmailsPage implements OnInit {
  emailsForm: FormGroup;
  emails: Email[] = [];
  
  emailsAntigos: string[] = [];

  constructor(private fb: FormBuilder, private emailsService: EmailsService, private navCtrl: NavController, private alertController: AlertController) {
    this.emailsForm = this.fb.group({
      emails: this.fb.array([])
    });
  }

  ngOnInit() {
   
    this.emailsService.getEmailsPorServidorId().subscribe(
      emails => {
        this.inicializarFormulario(emails);
      },
      error => {
        console.error('Erro ao obter e-mails:', error);
      }
    );
  }

 inicializarFormulario(emailsData: any[]) {
  const emailsArray = this.emailsArray;
  this.emails = emailsData.map((emailData, index) => {
    const email = new Email();
    Object.assign(email, emailData);

    this.emailsAntigos[index] = email.email ?? ''; 

    emailsArray.push(this.fb.group({
      email: [email.email, [Validators.required, Validators.email]],
      tipo: [email.tipo]
    }));

    return email;
  });
}

  get emailsArray() {
    return this.emailsForm.get('emails') as FormArray;
  }
  
  async goBack() {
  let alteracoesNaoSalvas = false;

  this.emails.forEach((email, index) => {
	  
  const novoEmail = email?.email?.trim();
  const antigoEmail = this.emailsAntigos[index]?.trim();

  

  if (novoEmail !== antigoEmail) {
    alteracoesNaoSalvas = true;
  }
  });
  

  if (this.emailsForm.dirty || alteracoesNaoSalvas) {
    const alert = await this.alertController.create({
      header: 'Alterações não salvas',
      message: 'As alterações nos e-mails não foram salvas. Deseja sair mesmo assim?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          cssClass: 'secondary',
          handler: (blah) => {
            console.log('Operação cancelada');
          }
        }, 
        {
          text: 'Sair',
          handler: () => {
            this.navCtrl.navigateBack('/cadastro');
          }
        }
      ]
    });

    await alert.present();
  } else {
    this.navCtrl.navigateBack('/cadastro');
  }
}
  onUpdate(email: any, index: number) {
   

    const emailParaAtualizar = {
      email: email.email
    };

    this.emailsService.atualizarEmails( emailParaAtualizar).subscribe(
      response => {
        console.log('Atualização bem-sucedida:', response);
        this.mostrarIconeSalvamento('checkmark-circle');
        this.emails[index].atualizacaoBemSucedida = true; 
		
		this.emailsForm.markAsPristine();
      },
      error => {
        console.error('Erro na atualização:', error);
      }
    );
  }


async mostrarIconeSalvamento(nomeIcone: string) {
  const alert = await this.alertController.create({
    message: '',
    buttons: ['OK']
  });

  alert.message = `E-mail Salvo`;

  await alert.present();

  // Aguarde 2 segundos (2000 milissegundos) e, em seguida, feche automaticamente o alerta
  setTimeout(() => {
    alert.dismiss();
  }, 2000);
}
  
  
  async confirmarAtualizacao(email: any, index: number) {
  if (this.emailsForm.valid && this.emailsForm.dirty) {
    if (email.email !== this.emailsAntigos[index]) {
      const alert = await this.alertController.create({
        header: 'Confirmação',
        message: 'Você deseja salvar as alterações?',
        buttons: [
          {
            text: 'Cancelar',
            role: 'cancel',
            cssClass: 'secondary',
            handler: (blah) => {
              console.log('Atualização cancelada');
            }
          },
          {
            text: 'Confirmar',
            handler: () => {
              this.onUpdate(email, index); 
            }
          }
        ]
      });

      await alert.present();
    } else {
      console.log('E-mail não modificado');
    }
  } else {
    const mensagem = 'E-mail sem alterações ou inválido';
    console.log('Alerta de e-mail inválido ou sem alterações fechado');
  }
}
  

}
