import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CreateKriLuluComponent } from './create-kri-lulu.component';

describe('CreateKriLuluComponent', () => {
  let component: CreateKriLuluComponent;
  let fixture: ComponentFixture<CreateKriLuluComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CreateKriLuluComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateKriLuluComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
