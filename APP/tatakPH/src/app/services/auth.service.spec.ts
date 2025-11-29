import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { AngularFireAuth } from '@angular/fire/compat/auth';

// Mock AngularFireAuth
const AngularFireAuthStub = {
  signInWithEmailAndPassword: jasmine.createSpy('signInWithEmailAndPassword').and.returnValue(Promise.resolve({ user: { uid: '123' } })),
  signInWithPopup: jasmine.createSpy('signInWithPopup').and.returnValue(Promise.resolve({ user: { uid: '123' } })),
  signOut: jasmine.createSpy('signOut').and.returnValue(Promise.resolve()),
  sendPasswordResetEmail: jasmine.createSpy('sendPasswordResetEmail').and.returnValue(Promise.resolve())
};

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: AngularFireAuth, useValue: AngularFireAuthStub }
      ]
    });
    service = TestBed.inject(AuthService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call signInWithEmailAndPassword on signInWithEmail', async () => {
    await service.signInWithEmail('test@example.com', 'password123');
    expect(AngularFireAuthStub.signInWithEmailAndPassword).toHaveBeenCalledWith('test@example.com', 'password123');
  });

  it('should call signInWithPopup on signInWithGoogle', async () => {
    await service.signInWithGoogle();
    expect(AngularFireAuthStub.signInWithPopup).toHaveBeenCalled();
  });

  it('should call signInWithPopup on signInWithFacebook', async () => {
    await service.signInWithFacebook();
    expect(AngularFireAuthStub.signInWithPopup).toHaveBeenCalled();
  });

  it('should call signOut on signOut', async () => {
    await service.signOut();
    expect(AngularFireAuthStub.signOut).toHaveBeenCalled();
  });

  it('should call sendPasswordResetEmail on sendPasswordResetEmail', async () => {
    await service.sendPasswordResetEmail('test@example.com');
    expect(AngularFireAuthStub.sendPasswordResetEmail).toHaveBeenCalledWith('test@example.com');
  });
});
