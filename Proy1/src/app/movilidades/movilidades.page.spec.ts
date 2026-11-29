import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MovilidadesPage } from './movilidades.page';

describe('MovilidadesPage', () => {
  let component: MovilidadesPage;
  let fixture: ComponentFixture<MovilidadesPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(MovilidadesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
