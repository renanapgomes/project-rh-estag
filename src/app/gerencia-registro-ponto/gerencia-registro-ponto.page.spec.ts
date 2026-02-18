import { ComponentFixture, TestBed,waitForAsync } from '@angular/core/testing';
import { GerenciaRegistroPontoPage } from './gerencia-registro-ponto.page';

describe('GerenciaRegistroPontoPage', () => {
  let component: GerenciaRegistroPontoPage;
  let fixture: ComponentFixture<GerenciaRegistroPontoPage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ GerenciaRegistroPontoPage ]
    }).compileComponents();

    fixture = TestBed.createComponent(GerenciaRegistroPontoPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
