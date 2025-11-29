import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { AuthService } from '../services/auth.service'; // adjust path

@Component({
  selector: 'app-signup',
  templateUrl: './signup.page.html',
  styleUrls: ['./signup.page.scss'],
  standalone: false
})
export class SignupPage {
  firstName: string = '';
  lastName: string = '';
  birthMonth: number | null = null;
  birthDay: number | null = null;
  birthYear: number | null = null;
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  agreeToTerms: boolean = false;

  constructor(
    private router: Router,
    private authService: AuthService,
    private alertController: AlertController
  ) {}

  // Full signup validation
  async joinNow() {
    if (!this.firstName || !this.lastName || !this.email || !this.password || !this.confirmPassword) {
      await this.showAlert('Error', 'All fields are required');
      return;
    }

    if (!this.birthMonth || !this.birthDay || !this.birthYear) {
      await this.showAlert('Error', 'Please enter your complete birth date');
      return;
    }

    if (!this.agreeToTerms) {
      await this.showAlert('Error', 'You must agree to the Terms and Conditions');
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

    if (this.password !== this.confirmPassword) {
      await this.showAlert('Error', 'Passwords do not match');
      return;
    }

    try {
      // Firebase signup
      await this.authService.signUpWithEmail(this.email, this.password);
      await this.showAlert('Success', 'Account created successfully!');
      this.router.navigate(['/signin']);
    } catch (error: any) {
      let msg = 'Signup failed';
      switch (error.code) {
        case 'auth/email-already-in-use': msg = 'Email is already in use'; break;
        case 'auth/invalid-email': msg = 'Invalid email'; break;
        case 'auth/operation-not-allowed': msg = 'Operation not allowed'; break;
        case 'auth/weak-password': msg = 'Weak password'; break;
      }
      await this.showAlert('Error', msg);
    }
  }

  isValidEmail(email: string): boolean {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }

  goToSignin() {
    this.router.navigate(['/signin']);
  }

  private async showAlert(header: string, message: string) {
    const alert = await this.alertController.create({ header, message, buttons: ['OK'] });
    await alert.present();
  }
}
