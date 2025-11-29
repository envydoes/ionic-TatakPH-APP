import { Injectable } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import firebase from 'firebase/compat/app';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private afAuth: AngularFireAuth) {}

  // Google login for mobile (redirect)
  signInWithGoogle() {
    const provider = new firebase.auth.GoogleAuthProvider();
    return this.afAuth.signInWithRedirect(provider);
  }

  // Facebook login for mobile (redirect)
  signInWithFacebook() {
    const provider = new firebase.auth.FacebookAuthProvider();
    return this.afAuth.signInWithRedirect(provider);
  }

  // Handle redirect result (for mobile)
  async handleRedirectResult() {
    const result = await this.afAuth.getRedirectResult();
    if (result.user) {
      return result.user;
    }
    return null;
  }

  // Email/password login
  signInWithEmail(email: string, password: string) {
    return this.afAuth.signInWithEmailAndPassword(email, password);
  }

  // Email/password signup
  signUpWithEmail(email: string, password: string) {
    return this.afAuth.createUserWithEmailAndPassword(email, password);
  }

  // Logout
  signOut() {
    return this.afAuth.signOut();
  }

  // Password reset
  sendPasswordResetEmail(email: string) {
    return this.afAuth.sendPasswordResetEmail(email);
  }
}
