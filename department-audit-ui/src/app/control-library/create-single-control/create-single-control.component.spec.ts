import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CreateSingleControlComponent } from './create-single-control.component';

describe('CreateSingleControlComponent', () => {
  let component: CreateSingleControlComponent;
  let fixture: ComponentFixture<CreateSingleControlComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CreateSingleControlComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateSingleControlComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
