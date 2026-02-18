import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ControlTypeCreateComponent } from './control-type-create.component';

describe('ControlTypeCreateComponent', () => {
  let component: ControlTypeCreateComponent;
  let fixture: ComponentFixture<ControlTypeCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ControlTypeCreateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ControlTypeCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
