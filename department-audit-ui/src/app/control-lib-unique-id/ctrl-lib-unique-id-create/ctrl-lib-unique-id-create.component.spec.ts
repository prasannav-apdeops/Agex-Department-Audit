import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CtrlLibUniqueIdCreateComponent } from './ctrl-lib-unique-id-create.component';

describe('CtrlLibUniqueIdCreateComponent', () => {
  let component: CtrlLibUniqueIdCreateComponent;
  let fixture: ComponentFixture<CtrlLibUniqueIdCreateComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CtrlLibUniqueIdCreateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CtrlLibUniqueIdCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
