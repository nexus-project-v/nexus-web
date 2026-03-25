import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { signal } from '@angular/core';
import { AppShellComponent } from './app-shell.component';
import { AuthService } from '../core/auth/auth.service';

const mockUser = { id: 1, email: 'admin@nexus.com', name: 'Admin Nexus', role: 'admin' as const };

describe('AppShellComponent', () => {
  let component: AppShellComponent;
  let fixture: ComponentFixture<AppShellComponent>;
  let mockAuthService: any;

  beforeEach(async () => {
    mockAuthService = {
      currentUser: signal(mockUser),
      isLoggedIn: signal(true),
      logout: jasmine.createSpy('logout'),
    };

    await TestBed.configureTestingModule({
      imports: [AppShellComponent, RouterTestingModule],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    }).compileComponents();

    fixture = TestBed.createComponent(AppShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('should create', () => expect(component).toBeTruthy());

  // ── navbar brand ──────────────────────────────────────────────────────────
  it('renders Vivo brand name', () => {
    const brand: HTMLElement = fixture.nativeElement.querySelector('.brand-name');
    expect(brand?.textContent?.trim()).toBe('Vivo');
  });

  it('renders brand subtitle', () => {
    const sub: HTMLElement = fixture.nativeElement.querySelector('.brand-sub');
    expect(sub?.textContent?.trim()).toContain('Gestão de Mudanças');
  });

  // ── usuário ───────────────────────────────────────────────────────────────
  it('displays user initial in avatar', () => {
    const avatar: HTMLElement = fixture.nativeElement.querySelector('.user-avatar');
    expect(avatar?.textContent?.trim()).toBe('A');
  });

  it('displays user name', () => {
    const text: string = fixture.nativeElement.textContent;
    expect(text).toContain('Admin Nexus');
  });

  // ── computed signals ──────────────────────────────────────────────────────
  it('userName returns name from currentUser', () => {
    expect(component.userName()).toBe('Admin Nexus');
  });

  it('userInitial returns first letter of name', () => {
    expect(component.userInitial()).toBe('A');
  });

  it('userName returns empty string when no user', () => {
    mockAuthService.currentUser.set(null);
    expect(component.userName()).toBe('');
  });

  // ── logout ────────────────────────────────────────────────────────────────
  it('calls authService.logout on button click', () => {
    const btn: HTMLButtonElement = fixture.nativeElement.querySelector('button.btn-ghost');
    btn.click();
    expect(mockAuthService.logout).toHaveBeenCalled();
  });

  // ── links de navegação ────────────────────────────────────────────────────
  it('renders Monitoramento de GMUD nav link', () => {
    const links = fixture.nativeElement.querySelectorAll('.nav-link');
    const texts = Array.from(links).map((l: any) => l.textContent.trim());
    expect(texts).toContain('Monitoramento de GMUD');
  });

  it('renders Componentes nav link', () => {
    const links = fixture.nativeElement.querySelectorAll('.nav-link');
    const texts = Array.from(links).map((l: any) => l.textContent.trim());
    expect(texts).toContain('Componentes');
  });
});
