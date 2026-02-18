import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RegistroPontoService } from './registro-ponto.service';
import { LocalStorageService } from '../services/local-storage.service';
import { environment } from '../../environments/environment';
import { testConfig } from '../constants/test-config';

describe('RegistroPontoService', () => {
  let service: RegistroPontoService;
  let httpMock: HttpTestingController;
  let localStorageService: jasmine.SpyObj<LocalStorageService>;
  const apiUrl = environment.pathRequest.sso;
  const mockToken = testConfig.mockToken;

  beforeEach(() => {
    const localStorageSpy = jasmine.createSpyObj('LocalStorageService', [
      'login',
      'salvarDadosServidor',
      'salvarAccessToken',
      'obterEAtribuirRolesUsuario',
      'obterAccessTokenApi',
      'verificarAdmin',
      'obterDadosServidor',
    ]);
    localStorageSpy.obterDadosServidor.and.returnValue({
      account: 'mockAccount',
      nome: 'mockUsuario',
      matricula: 'mockIdUsuario',
      email: 'mockEmail',
      atGraph: 'mockAccessToken',
      expiraEm: 'mockExpiraToken',
      atApi: mockToken,
    });

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        RegistroPontoService,
        { provide: LocalStorageService, useValue: localStorageSpy },
      ],
    });
    service = TestBed.inject(RegistroPontoService);
    httpMock = TestBed.inject(HttpTestingController);
    localStorageService = TestBed.inject(LocalStorageService) as jasmine.SpyObj<LocalStorageService>;
  });

  afterEach(() => {
    httpMock.verify();
  });

  function setMockToken() {
    localStorageService.obterAccessTokenApi.and.returnValue(mockToken);
  }

  it('deve chamar incluirFrequencia com URL e cabeçalhos corretos', () => {
    const frequencia = {
      data: '2024-01-01',
      horarioEntrada: '08:00',
      horarioSaida: '17:00',
      tipoOcorrencia: 'Normal'
    };
    setMockToken();
    service.incluirFrequencia(frequencia).subscribe(response => {
      expect(response).toEqual({});
    });
    const req = httpMock.expectOne(`${apiUrl}/estagiarios/frequencias`);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Authorization')).toBe(mockToken);
    req.flush({});
  });

  it('deve chamar alterarFrequencia com URL e cabeçalhos corretos', () => {
    const idFrequencia = '018f6109-f9a6-761e-9d0c-12c70c16ecdd';
    const frequencia = {
      data: '2024-01-01',
      horarioEntrada: '08:00',
      horarioSaida: '17:00',
      tipoOcorrencia: 'Normal'
    };
    setMockToken();
    service.alterarFrequencia(idFrequencia, frequencia).subscribe(response => {
      expect(response).toEqual({});
    });
    const req = httpMock.expectOne(`${apiUrl}/estagiarios/frequencias/${idFrequencia}`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.headers.get('Authorization')).toBe(mockToken);
    req.flush({});
  });

  it('deve chamar removerPonto com URL e cabeçalhos corretos', (done) => {
    const idFrequencia = '018f6109-f9a6-761e-9d0c-12c70c16ecdd';
    setMockToken();
    service.removerPonto(idFrequencia).subscribe(response => {
      done();
    });
    const req = httpMock.expectOne(`${apiUrl}/estagiarios/frequencias/${idFrequencia}`);
    expect(req.request.method).toBe('DELETE');
    expect(req.request.headers.get('Authorization')).toBe(mockToken);
    req.flush({});
  });

  it('deve chamar enviarFrequencias com URL e cabeçalhos corretos', () => {
    const frequencias = [{
      data: '2024-01-01',
      habilitado: true,
      situacaoFrequencia: 'Homologado'
    }];
    setMockToken();
    service.enviarFrequencias(frequencias).subscribe(response => {
      expect(response).toEqual({});
    });
    const req = httpMock.expectOne(`${apiUrl}/estagiarios/frequencias/situacoes/agregacao`);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Authorization')).toBe(mockToken);
    req.flush({});
  });

  it('deve lidar com erro 404 ao incluir frequencia', () => {
    const frequencia = {
      data: '2024-01-01',
      horarioEntrada: '09:00',
      horarioSaida: '12:00',
      tipoOcorrencia: 'Atraso'
    };
    setMockToken();
    service.incluirFrequencia(frequencia).subscribe(
      () => fail('deveria ter falhado com 404'),
      (error) => {
        expect(error.status).toBe(404);
      }
    );
    const req = httpMock.expectOne(`${apiUrl}/estagiarios/frequencias`);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Authorization')).toBe(mockToken);
    req.flush('Servidor não encontrado.', { status: 404, statusText: 'Not Found' });
  });

  it('deve lidar com erro 500 ao alterar frequencia', () => {
    const idFrequencia = '018f6109-f9a6-761e-9d0c-12c70c16ecdd';
    const frequencia = {
      data: '2024-01-01',
      horarioEntrada: '08:00',
      horarioSaida: '17:00',
      tipoOcorrencia: 'Normal'
    };
    setMockToken();
    service.alterarFrequencia(idFrequencia, frequencia).subscribe(
      () => fail('deveria ter falhado com 500'),
      (error) => {
        expect(error.status).toBe(500);
      }
    );
    const req = httpMock.expectOne(`${apiUrl}/estagiarios/frequencias/${idFrequencia}`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.headers.get('Authorization')).toBe(mockToken);
    req.flush('Erro interno do servidor', { status: 500, statusText: 'Internal Server Error' });
  });

  it('deve lidar com falha de rede ao remover ponto', (done) => {
    const idFrequencia = '018f6109-f9a6-761e-9d0c-12c70c16ecdd';
    setMockToken();
    service.removerPonto(idFrequencia).subscribe(
      () => fail('deveria ter falhado com erro de rede'),
      (error) => {
        expect(error.status).toBe(0);
        done();
      }
    );
    const req = httpMock.expectOne(`${apiUrl}/estagiarios/frequencias/${idFrequencia}`);
    expect(req.request.method).toBe('DELETE');
    expect(req.request.headers.get('Authorization')).toBe(mockToken);
    req.error(new ErrorEvent('Network error'));
  });

  it('deve lidar com erro 401 ao enviar frequencias', () => {
    const frequencias = [{
      data: '2024-01-01',
      habilitado: true,
      situacaoFrequencia: 'Lancado'
    }];
    setMockToken();
    service.enviarFrequencias(frequencias).subscribe(
      () => fail('deveria ter falhado com 401'),
      (error) => {
        expect(error.status).toBe(401);
      }
    );
    const req = httpMock.expectOne(`${apiUrl}/estagiarios/frequencias/situacoes/agregacao`);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Authorization')).toBe(mockToken);
    req.flush('Não autorizado', { status: 401, statusText: 'Unauthorized' });
  });
});
