import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ObservationEntryComponent } from './observation-entry.component';

describe('ObservationEntryComponent', () => {
  let component: ObservationEntryComponent;
  let fixture: ComponentFixture<ObservationEntryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ObservationEntryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ObservationEntryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
