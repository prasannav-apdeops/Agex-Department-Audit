import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StageWiseBreakupComponent } from './stage-wise-breakup.component';

describe('StageWiseBreakupComponent', () => {
  let component: StageWiseBreakupComponent;
  let fixture: ComponentFixture<StageWiseBreakupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StageWiseBreakupComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StageWiseBreakupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
