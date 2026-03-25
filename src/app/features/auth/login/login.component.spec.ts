import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { LoginComponent } from './login.component';
import { AuthService } from '../../../core/auth/auth.service';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let mockAuthService: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    mockAuthService = jasmine.createSpyObj('AuthService', ['login']);

    await TestBed.configureTestingModule({
      imports: [LoginComponent, RouterTestingModule],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('form is invalid when empty', () => {
    component.form.setValue({ email: '', password: '' });
    expect(component.form.invalid).toBeTrue();
  });

  it('form is valid with correct email/password format', () => {
    component.form.setValue({ email: 'test@example.com', password: 'password123' });
    expect(component.form.valid).toBeTrue();
  });

  it('sets error signal on wrong credentials', fakeAsync(() => {
    mockAuthService.login.and.returnValue(false);
    component.form.setValue({ email: 'wrong@email.com', password: 'wrongpass' });
    component.onSubmit();
    tick(400);
    expect(component.error()).toBe('E-mail ou senha incorretos. Verifique suas credenciais.');
  }));

  it('pre-fills form with demo credentials', () => {
    expect(component.form.get('email')?.value).toBe('admin@nexus.com');
    expect(component.form.get('password')?.value).toBe('nexus123');
  });
});
