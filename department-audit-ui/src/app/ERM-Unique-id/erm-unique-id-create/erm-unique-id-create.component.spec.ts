import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ErmUniqueIdCreateComponent } from './erm-unique-id-create.component';

describe('ErmUniqueIdCreateComponent', () => {
  let component: ErmUniqueIdCreateComponent;
  let fixture: ComponentFixture<ErmUniqueIdCreateComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ErmUniqueIdCreateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ErmUniqueIdCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
