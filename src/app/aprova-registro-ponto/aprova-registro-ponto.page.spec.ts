import { ComponentFixture, TestBed,waitForAsync } from '@angular/core/testing';
import { AprovaRegistroPontoPage } from './aprova-registro-ponto.page';

describe('AprovaRegistroPontoPage', () => {
  let component: AprovaRegistroPontoPage;
  let fixture: ComponentFixture<AprovaRegistroPontoPage>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ AprovaRegistroPontoPage ]
    }).compileComponents();

    fixture = TestBed.createComponent(AprovaRegistroPontoPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
