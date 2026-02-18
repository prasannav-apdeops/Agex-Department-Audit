import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ThresholdDefinitionLuluComponent } from './threshold-definition-lulu.component';

describe('ThresholdDefinitionLuluComponent', () => {
  let component: ThresholdDefinitionLuluComponent;
  let fixture: ComponentFixture<ThresholdDefinitionLuluComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ThresholdDefinitionLuluComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ThresholdDefinitionLuluComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
