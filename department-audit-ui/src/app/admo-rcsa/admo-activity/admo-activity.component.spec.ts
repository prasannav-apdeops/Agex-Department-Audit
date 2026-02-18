import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoActivityComponent } from './admo-activity.component';

describe('AdmoActivityComponent', () => {
  let component: AdmoActivityComponent;
  let fixture: ComponentFixture<AdmoActivityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoActivityComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoActivityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
