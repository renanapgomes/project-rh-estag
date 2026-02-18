import { Component, OnInit } from '@angular/core';
import { IonicModule } from '@ionic/angular';


@Component({
  selector: 'app-modal-situacao',
  templateUrl: './modal-situacao.page.html',
  styleUrls: ['./modal-situacao.page.scss'],
})
export class ModalSituacaoPage implements OnInit {

  semestre?: string;
 


  constructor(
  
  ) {
    
  }

  ngOnInit() {
  
  }

  salvarSituacao(){

  }
 
  private getDateString(date: Date): string {
    return date.toISOString().split('T')[0];
  }

 
  
}
