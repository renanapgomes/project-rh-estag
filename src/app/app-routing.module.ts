import { NgModule } from "@angular/core";
import { PreloadAllModules, RouterModule, Routes } from "@angular/router";
import { AuthGuard } from "./guards/auth.guard";

const routes: Routes = [
  { path: "", redirectTo: "home", pathMatch: "full" },
  {
    path: "login",
    loadChildren: () =>
      import("./login/login.module").then((m) => m.LoginPageModule),
  },
  {
    path: "auth",
    loadChildren: () =>
      import("./auth/auth.module").then((m) => m.AuthPageModule),
    canActivate: [AuthGuard],
  },
  {
    path: "home",
    loadChildren: () =>
      import("./home/home.module").then((m) => m.HomePageModule)
  },
  {
    path: "cadastro",
    loadChildren: () =>
      import("./cadastro/cadastro.module").then((m) => m.CadastroModule),
    canActivate: [AuthGuard],
  },
  {
    path: "relatorios",
    loadChildren: () =>
      import("./relatorios/relatorios.module").then(
        (m) => m.RelatoriosPageModule
      ),
    canActivate: [AuthGuard],
  },
  {
    path: "calendario",
    loadChildren: () =>
      import("./calendario/calendario.module").then(
        (m) => m.CalendarioPageModule
      ),
    canActivate: [AuthGuard],
  },
  {
    path: "situacao-academica",
    loadChildren: () =>
      import("./situacao-academica/situacao-academica.module").then(
        (m) => m.SituacaoAcademicaPageModule
      ),
    canActivate: [AuthGuard],
  },
  {
    path: "afastamentos",
    loadChildren: () =>
      import("./afastamentos/afastamentos.module").then(
        (m) => m.AfastamentosPageModule
      ),
    canActivate: [AuthGuard],
  },
  {
    path: "cracha",
    loadChildren: () =>
      import("./cracha/cracha.module").then((m) => m.CrachaPageModule),
    canActivate: [AuthGuard],
  },
  {
    path: "registro-ponto",
    loadChildren: () =>
      import("./registro-ponto/registro-ponto.module").then(
        (m) => m.RegistroPontoPageModule
      ),
    canActivate: [AuthGuard],
  },
  {
    path: "gerencia-registro-ponto",
    loadChildren: () =>
      import("./gerencia-registro-ponto/gerencia-registro-ponto.module").then(
        (m) => m.GerenciaRegistroPontoPageModule
      )
  },
  {
    path: "aprova-registro-ponto",
    loadChildren: () =>
      import("./aprova-registro-ponto/aprova-registro-ponto.module").then(
        (m) => m.AprovaRegistroPontoPageModule
      ),
    canActivate: [AuthGuard],
  },
  {
    path: 'notifications/:id',
    loadChildren: () => 
      import('./notifications/detail/notifications.module').then( 
        m => m.NotificationsPageModule)
  },
  {
    path: 'notifications-list',
    loadChildren: () => 
      import("./notifications/list/notifications-list.module").then( 
        m => m.NotificationsListPageModule)
  },
  { path: "**", redirectTo: "/home", pathMatch: "full" }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}
