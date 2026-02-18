import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndividualApGridComponent } from './individual-ap-grid.component';

describe('IndividualApGridComponent', () => {
  let component: IndividualApGridComponent;
  let fixture: ComponentFixture<IndividualApGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IndividualApGridComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IndividualApGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
