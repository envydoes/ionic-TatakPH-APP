import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { AuthService } from '../services/auth.service'; // adjust path

@Component({
  selector: 'app-signin',
  templateUrl: './signin.page.html',
  styleUrls: ['./signin.page.scss'],
  standalone: false
})
export class SigninPage {
  email: string = '';
  password: string = '';
  rememberMe: boolean = false;

  constructor(
    private router: Router,
    private authService: AuthService,
    private alertController: AlertController
  ) {}

  // Email/password login
  async signIn() {
    if (!this.email || !this.password) {
      await this.showAlert('Error', 'Email and password are required');
      return;
    }
    if (!this.isValidEmail(this.email)) {
      await this.showAlert('Error', 'Invalid email address');
      return;
    }
    if (this.password.length < 6) {
      await this.showAlert('Error', 'Password must be at least 6 characters');
      return;
    }

    try {
      await this.authService.signInWithEmail(this.email, this.password);
      await this.showAlert('Login successful!', 'Welcome to TatakPH');
      this.router.navigate(['/home']);
    } catch (error: any) {
      let msg = 'Login failed';
      switch (error.code) {
        case 'auth/user-not-found': msg = 'No account found'; break;
        case 'auth/wrong-password': msg = 'Incorrect password'; break;
        case 'auth/invalid-email': msg = 'Invalid email'; break;
      }
      await this.showAlert('Error', msg);
    }
  }

  async signInWithGoogle() {
    try {
      await this.authService.signInWithGoogle();
      await this.showAlert('Success', 'Google login successful!');
      this.router.navigate(['/home']);
    } catch (error: any) {
      await this.showAlert('Error', 'Google login failed: ' + error.message);
    }
  }
  async ngOnInit() {
  const user = await this.authService.handleRedirectResult();
  if (user) {
    await this.showAlert('Success', 'Google login successful!');
    this.router.navigate(['/home']);
  }
}
  async signInWithFacebook() {
    try {
      await this.authService.signInWithFacebook();
      await this.showAlert('Success', 'Facebook login successful!');
      this.router.navigate(['/home']);
    } catch (error: any) {
      await this.showAlert('Error', 'Facebook login failed: ' + error.message);
    }
  }
  async signInWithInstagram() {
  await this.showAlert('Not Available', 'Instagram login is not yet implemented');
  }

  async forgotPassword() {
    const alert = await this.alertController.create({
      header: 'Forgot Password',
      message: 'Enter your email to reset password',
      inputs: [{ name: 'email', type: 'email', placeholder: 'Email', value: this.email }],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Send Reset Link',
          handler: async (data) => {
            if (!data.email || !this.isValidEmail(data.email)) {
              await this.showAlert('Error', 'Please enter a valid email');
              return false;
            }
            try {
              await this.authService.sendPasswordResetEmail(data.email);
              await this.showAlert('Success', 'Password reset link sent!');
              return true;
            } catch (error: any) {
              await this.showAlert('Error', 'Failed to send reset link');
              return false;
            }
          }
        }
      ]
    });
    await alert.present();
  }

  isValidEmail(email: string): boolean {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }

  goToSignup() {
    this.router.navigate(['/signup']);
  }

  private async showAlert(header: string, message: string) {
    const alert = await this.alertController.create({ header, message, buttons: ['OK'] });
    await alert.present();
  }
}
