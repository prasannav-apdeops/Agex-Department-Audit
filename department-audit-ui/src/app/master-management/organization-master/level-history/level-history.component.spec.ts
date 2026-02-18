import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LevelHistoryComponent } from './level-history.component';

describe('LevelHistoryComponent', () => {
  let component: LevelHistoryComponent;
  let fixture: ComponentFixture<LevelHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LevelHistoryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LevelHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
