import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map, mergeMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { LocalStorageService } from '../services/local-storage.service';
import { Documento } from '../shared/models/Documento.model';
import { SituacaoAcademica } from '../shared/models/situacao-academica.model';

@Injectable({
  providedIn: 'root'
})
export class SituacaoAcademicaService {
  private apiUrl = environment.pathRequest.apiUrlEstagiario;

  constructor(private http: HttpClient, private localStorageService: LocalStorageService) { }

  carregarSituacoesAcademicas(): Observable<SituacaoAcademica[]> {
      return this.http.get<SituacaoAcademica[]>(`${this.apiUrl}/servidores/estagiarios/situacoesacademicas`, { withCredentials: true });
  }

  getDocumentosPorSituacaoAcademica(idDocumento: number): Observable<any> {
    if (idDocumento === undefined) {
      return of(null);
    }

      return this.http.get(`${this.apiUrl}/estagiarios/documentos/${idDocumento}`, { withCredentials: true });
    
  }

  carregarSituacoesAcademicasComDocumentos(): Observable<SituacaoAcademica[]> {
    return this.http.get<unknown>(`${this.apiUrl}/servidores/estagiarios/situacoesacademicas`, { withCredentials: true })
      .pipe(
        map((data: any) => data as SituacaoAcademica[]),
        mergeMap(situacoesAcademicas => {
          const observables: Observable<SituacaoAcademica>[] = [];

          situacoesAcademicas.forEach(situacao => {

            if (situacao.idDocumento) {
              observables.push(
                this.getDocumentosPorSituacaoAcademica(parseInt(situacao.documento as string, 10)).pipe(
                  map(documento => {
                    situacao.arquivoNome = documento.arquivoNome;
                    return situacao;
                  })
                )
              );
            } else {
              observables.push(of(situacao));
            }
          });

          return forkJoin(observables);
        })
      );
    
  }

  incluirSituacaoAcademicaComDocumento(situacaoAcademica: SituacaoAcademica, arquivo: File): Observable<void> {
    return this.uploadDocumento(arquivo).pipe(
      mergeMap((idArquivo: number) => {

        const idDocumento: any = idArquivo;

        situacaoAcademica.idDocumento = idDocumento.id;

        return this.incluirSituacaoAcademica(situacaoAcademica);
      })
    );
  }

  uploadDocumento(arquivo: File): Observable<number> {
    
      const formData: FormData = new FormData();
      formData.append('arquivo', arquivo, arquivo.name);

      return this.http.post<number>(`${this.apiUrl}/servidores/estagiarios/documentos`, formData, { withCredentials: true });
    }


  private fazerChamadaHttpPost(url: string, formData: FormData): Observable<Documento> {
    return this.http.post<Documento>(url, formData, { withCredentials: true });
  }

  uploadAlterarDocumento(idDocumento: number, arquivo: File, situacao: SituacaoAcademica, idSituacao: number): Observable<number> {
    
      
      const formData: FormData = new FormData();
      formData.append('arquivo', arquivo, arquivo.name);

      const url = `${this.apiUrl}/servidores/estagiarios/documentos/${idDocumento}`;

      let documentoId: number;

      this.fazerChamadaHttpPost(url, formData).subscribe(
        (documento: Documento) => {

          documentoId = documento.id;
          situacao.idDocumento = documentoId;

          this.alterarSituacaoAcademica(idSituacao, situacao);
        },
        (error: HttpErrorResponse) => {
          console.error('Erro na chamada:', error);

          if (error.status === 400 && error.error) {
            console.error('Detalhes do erro:', error.error);
          }
        }
      );
      return of(documentoId!);
    
  }

  incluirSituacaoAcademica(situacaoAcademica: SituacaoAcademica): Observable<void> {
    let situacaoAcademicaInsert = new SituacaoAcademica({
      idFormacaoAcademica: situacaoAcademica.idFormacaoAcademica,
      semestre: situacaoAcademica.semestre,
      idDocumento: Number(situacaoAcademica.idDocumento),
    });

    return this.http.post<void>(`${this.apiUrl}/servidores/estagiarios/situacoesacademicas`, situacaoAcademicaInsert, { withCredentials: true })
      .pipe(
        catchError((error: any) => {
          console.error('Erro ao incluir situação acadêmica:', error);
          throw error;
        })
      );    
  }

  alterarSituacaoAcademicaComDocumento(idSituacao: number, situacaoAcademica: SituacaoAcademica, arquivo: File): Observable<number> {
    this.uploadAlterarDocumento(situacaoAcademica.idDocumento!, arquivo, situacaoAcademica, idSituacao);
    return of();
  }

  private fazerChamadaHttp(url: string, body: any): Observable<void> {
    const headers = new HttpHeaders({
      'accept': 'application/json',
      'Content-Type': 'application/json'
    });
    return this.http.patch<void>(url, body, { headers });
  }

  alterarSituacaoAcademica(idSituacao: number, situacaoAcademica: any): Observable<void> {
    

      const body = {
        semestre: situacaoAcademica.semestre.toString(),
        idDocumento: situacaoAcademica.idDocumento.toString(),
      };

      const url = `${this.apiUrl}/servidores/estagiarios/situacoesacademicas/${idSituacao}`;

      this.fazerChamadaHttp(url, body).subscribe(
        () => {
          console.log('Alteração realizada com sucesso!');
        },
        (error: HttpErrorResponse) => {
          console.error('Erro na chamada:', error);


          if (error.status === 400 && error.error) {
            console.error('Detalhes do erro:', error.error);
          }
        }
      );
    
    return of();
  }

  getArquivoPorIdDocumento(idDocumento: number, download: boolean = false): Observable<File | null> {
    if (!idDocumento) {
      return of(null);
    }   

    const responseType = download ? 'arraybuffer' : 'blob';

    return this.http.get(`${this.apiUrl}/servidores/estagiarios/documentos/${idDocumento}?download=${download}`, {
      withCredentials: true,
      responseType: responseType as 'arraybuffer'
    })
      .pipe(
        map((data: Blob | ArrayBuffer) => {
          if (download) {
            return new File([data], 'arquivo.pdf', { type: 'application/pdf' });
          } else {
            return new File([data], 'arquivo.pdf');
          }
        }),
        catchError(error => {
          if (error.status === 404) {
            console.warn('Documento não encontrado.');
            return of(null);
          } else {
            console.error('Erro ao obter arquivo por idDocumento:', error);
            throw error;
          }
        })
      );   
  }

  excluirSituacao(idSituacao: number): Observable<void> {
    this.http.delete<void>(`${this.apiUrl}/servidores/estagiarios/situacoesacademicas/${idSituacao}`, { withCredentials: true }).subscribe(
      () => {
        console.log('Remoção realizada com sucesso!');
      },
      (error: HttpErrorResponse) => {
        console.error('Erro na chamada:', error);

        if (error.status === 400 && error.error) {
          console.error('Detalhes do erro:', error.error);
        }
      }
    );
   
    return of();
  }
}
