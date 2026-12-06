import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FocusSettingsComponent } from './focus-settings.component';

describe('FocusSettingsComponent', () => {
  let component: FocusSettingsComponent;
  let fixture: ComponentFixture<FocusSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FocusSettingsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FocusSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
