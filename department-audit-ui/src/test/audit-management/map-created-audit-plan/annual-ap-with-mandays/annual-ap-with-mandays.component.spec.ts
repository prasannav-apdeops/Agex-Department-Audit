import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AnnualApWithMandaysComponent } from './annual-ap-with-mandays.component';

describe('AnnualApWithMandaysComponent', () => {
  let component: AnnualApWithMandaysComponent;
  let fixture: ComponentFixture<AnnualApWithMandaysComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AnnualApWithMandaysComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AnnualApWithMandaysComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
