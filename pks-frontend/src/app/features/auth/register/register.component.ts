import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {
  stepOneForm: FormGroup;
  stepTwoForm: FormGroup;
  errorMessage: string = '';
  currentStep: number = 0;
  isLoading: boolean = false;
  hidePassword: boolean = true;
  focusedField: string = ''; // ← отслеживаем какой поле в фокусе

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.stepOneForm = this.fb.group({
      login: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.stepTwoForm = this.fb.group({
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      middleName: ['']
    });
  }

  onFocus(fieldName: string): void {
    this.focusedField = fieldName;
  }

  onBlur(): void {
    this.focusedField = '';
  }

  onNextStepOne(): void {
    if (this.stepOneForm.invalid) {
      this.stepOneForm.markAllAsTouched();
      return;
    }

    this.errorMessage = '';
    this.isLoading = true;

    const validationRequest = {
      login: this.stepOneForm.value.login,
      email: this.stepOneForm.value.email
    };

    this.authService.validateExistance(validationRequest).subscribe({
      next: () => {
        this.isLoading = false;
        this.currentStep = 1;
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Логин или email уже заняты';
      }
    });
  }

  onSubmit(): void {
    if (this.stepTwoForm.invalid) {
      this.stepTwoForm.markAllAsTouched();
      return;
    }

    this.errorMessage = '';
    this.isLoading = true;

    const lastName = this.stepTwoForm.value.lastName.trim();
    const firstName = this.stepTwoForm.value.firstName.trim();
    const middleName = this.stepTwoForm.value.middleName?.trim();
    const fio = middleName ? `${lastName} ${firstName} ${middleName}` : `${lastName} ${firstName}`;

    const registerRequest = {
      login: this.stepOneForm.value.login,
      email: this.stepOneForm.value.email,
      password: this.stepOneForm.value.password,
      fio: fio
    };

    this.authService.register(registerRequest).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Ошибка регистрации';
      }
    });
  }

  onBack(): void {
    this.currentStep = 0;
    this.errorMessage = '';
  }
}
