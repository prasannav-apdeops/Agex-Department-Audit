import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { ErmUniqueIdGridComponent } from './erm-unique-id-grid.component';

describe('ErmUniqueIdGridComponent', () => {
  let component: ErmUniqueIdGridComponent;
  let fixture: ComponentFixture<ErmUniqueIdGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ErmUniqueIdGridComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ErmUniqueIdGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
