import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RcmBasicComponent } from './rcm-basic.component';

describe('RcmBasicComponent', () => {
  let component: RcmBasicComponent;
  let fixture: ComponentFixture<RcmBasicComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RcmBasicComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RcmBasicComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
