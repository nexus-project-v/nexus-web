import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(() => {
    routerSpy = jasmine.createSpyObj<Router>('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: Router, useValue: routerSpy },
      ],
    });

    service = TestBed.inject(AuthService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // --- isLoggedIn signal ---

  it('should have isLoggedIn false initially', () => {
    expect(service.isLoggedIn()).toBeFalse();
  });

  it('should have currentUser null initially', () => {
    expect(service.currentUser()).toBeNull();
  });

  // --- login ---

  it('should return true and set currentUser on valid credentials', () => {
    const result = service.login('admin@nexus.com', 'nexus123');
    expect(result).toBeTrue();
    expect(service.currentUser()).not.toBeNull();
    expect(service.currentUser()!.email).toBe('admin@nexus.com');
    expect(service.currentUser()!.role).toBe('admin');
  });

  it('should set isLoggedIn to true after successful login', () => {
    service.login('admin@nexus.com', 'nexus123');
    expect(service.isLoggedIn()).toBeTrue();
  });

  it('should return false on wrong password', () => {
    const result = service.login('admin@nexus.com', 'wrong');
    expect(result).toBeFalse();
    expect(service.isLoggedIn()).toBeFalse();
  });

  it('should return false on wrong email', () => {
    const result = service.login('other@nexus.com', 'nexus123');
    expect(result).toBeFalse();
    expect(service.isLoggedIn()).toBeFalse();
  });

  it('should be case-insensitive for email during login', () => {
    const result = service.login('ADMIN@NEXUS.COM', 'nexus123');
    expect(result).toBeTrue();
  });

  // --- logout ---

  it('should clear currentUser on logout', () => {
    service.login('admin@nexus.com', 'nexus123');
    service.logout();
    expect(service.currentUser()).toBeNull();
    expect(service.isLoggedIn()).toBeFalse();
  });

  it('should navigate to /login on logout', () => {
    service.login('admin@nexus.com', 'nexus123');
    service.logout();
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/login']);
  });

  // --- getToken ---

  it('should return empty string when not logged in', () => {
    expect(service.getToken()).toBe('');
  });

  it('should return a non-empty token when logged in', () => {
    service.login('admin@nexus.com', 'nexus123');
    expect(service.getToken()).toBeTruthy();
    expect(service.getToken()).toBe('mock-jwt-token-nexus-poc');
  });

  it('should return empty token after logout', () => {
    service.login('admin@nexus.com', 'nexus123');
    service.logout();
    expect(service.getToken()).toBe('');
  });
});
