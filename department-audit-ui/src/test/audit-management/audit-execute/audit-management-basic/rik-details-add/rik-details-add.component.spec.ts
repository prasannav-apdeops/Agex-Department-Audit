import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RikDetailsAddComponent } from './rik-details-add.component';

describe('RikDetailsAddComponent', () => {
  let component: RikDetailsAddComponent;
  let fixture: ComponentFixture<RikDetailsAddComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RikDetailsAddComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RikDetailsAddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
