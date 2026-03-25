import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { PageHeaderComponent } from './page-header.component';

describe('PageHeaderComponent', () => {
  let component: PageHeaderComponent;
  let fixture: ComponentFixture<PageHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PageHeaderComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PageHeaderComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'Test Title');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the title', () => {
    const h1 = fixture.debugElement.query(By.css('.page-title'));
    expect(h1.nativeElement.textContent.trim()).toBe('Test Title');
  });

  it('should not render subtitle when not provided', () => {
    const subtitle = fixture.debugElement.query(By.css('.page-subtitle'));
    expect(subtitle).toBeNull();
  });

  it('should render subtitle when provided', () => {
    fixture.componentRef.setInput('subtitle', 'A subtitle');
    fixture.detectChanges();
    const subtitle = fixture.debugElement.query(By.css('.page-subtitle'));
    expect(subtitle).toBeTruthy();
    expect(subtitle.nativeElement.textContent.trim()).toBe('A subtitle');
  });

  it('should not render back button by default', () => {
    const btn = fixture.debugElement.query(By.css('.back-btn'));
    expect(btn).toBeNull();
  });

  it('should render back button when showBack is true', () => {
    fixture.componentRef.setInput('showBack', true);
    fixture.detectChanges();
    const btn = fixture.debugElement.query(By.css('.back-btn'));
    expect(btn).toBeTruthy();
  });

  it('should hide back button again when showBack is set back to false', () => {
    fixture.componentRef.setInput('showBack', true);
    fixture.detectChanges();
    fixture.componentRef.setInput('showBack', false);
    fixture.detectChanges();
    const btn = fixture.debugElement.query(By.css('.back-btn'));
    expect(btn).toBeNull();
  });

  it('should emit back output when back button is clicked', () => {
    fixture.componentRef.setInput('showBack', true);
    fixture.detectChanges();

    let emitted = false;
    component.back.subscribe(() => (emitted = true));

    const btn = fixture.debugElement.query(By.css('.back-btn'));
    btn.nativeElement.click();

    expect(emitted).toBeTrue();
  });

  it('should not emit back if button is not present and showBack is false', () => {
    let emitCount = 0;
    component.back.subscribe(() => emitCount++);
    fixture.detectChanges();
    expect(emitCount).toBe(0);
  });

  it('should render header-actions slot (ng-content)', () => {
    // Verify the wrapper element is present for projected content
    const actions = fixture.debugElement.query(By.css('.header-actions'));
    expect(actions).toBeTruthy();
  });
});
