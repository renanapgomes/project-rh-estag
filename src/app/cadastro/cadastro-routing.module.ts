import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CadastroPage } from './cadastro.page';

const routes: Routes = [
  {
    path: '',
    component: CadastroPage
  },
  {
    path: 'dados-pessoais',
    loadChildren: () => import('./dados-pessoais/dados-pessoais.module').then( m => m.DadosPessoaisPageModule)
  },
  {
    path: 'documentos',
    loadChildren: () => import('./documentos/documentos.module').then( m => m.DocumentosPageModule)
  },
  {
    path: 'dados-profissionais',
    loadChildren: () => import('./dados-profissionais/dados-profissionais.module').then( m => m.DadosProfissionaisPageModule)
  },
  {
    path: 'dados-residenciais',
    loadChildren: () => import('./dados-residenciais/dados-residenciais.module').then( m => m.DadosResidenciaisPageModule)
  },
  {
    path: 'cargos',
    loadChildren: () => import('./cargos/cargos.module').then( m => m.CargosPageModule)
  },  {
    path: 'unidades-de-servico',
    loadChildren: () => import('./unidades-de-servico/unidades-de-servico.module').then( m => m.UnidadesDeServicoPageModule)
  },
  {
    path: 'formacoes-academicas',
    loadChildren: () => import('./formacoes-academicas/formacoes-academicas.module').then( m => m.FormacoesAcademicasPageModule)
  },
  {
    path: 'conta-bancaria',
    loadChildren: () => import('./conta-bancaria/conta-bancaria.module').then( m => m.ContaBancariaPageModule)
  },
  {
    path: 'parentes',
    loadChildren: () => import('./parentes/parentes.module').then( m => m.ParentesPageModule)
  },
  {
    path: 'telefones',
    loadChildren: () => import('./telefones/telefones.module').then( m => m.TelefonesPageModule)
  },
  {
    path: 'emails',
    loadChildren: () => import('./emails/emails.module').then( m => m.EmailsPageModule)
  },
  {
    path: 'supervisor',
    loadChildren: () => import('./supervisor/supervisor.module').then( m => m.SupervisorPageModule)
  }

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CadastroPageRoutingModule {}
