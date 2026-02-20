import { Component, OnInit, inject } from '@angular/core';
import {
  AbstractControl,
  Validators,
  ReactiveFormsModule,
  FormBuilder,
} from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { FieldErrorComponent } from '../../shared/components/field-error/field-error.component';
import { NgClass, AsyncPipe } from '@angular/common';
import { FormFieldComponent } from '../../shared/components/form-field/form-field.component';
import { Router, RouterLink } from '@angular/router';
import { LogoComponent } from '../../shared/components/logo/logo.component';

@Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.scss'],
    imports: [
        LogoComponent,
        RouterLink,
        ReactiveFormsModule,
        FormFieldComponent,
        NgClass,
        FieldErrorComponent,
        ButtonComponent,
        AsyncPipe,
    ]
})
export class LoginComponent implements OnInit {
  formBuilder = inject(FormBuilder);
  router = inject(Router);

  private loadingSubject = new BehaviorSubject<boolean>(false);
  isLoading$ = this.loadingSubject.asObservable();

  loginForm = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  constructor(
    private authService: AuthService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {}

  get form(): { [key: string]: AbstractControl } {
    return this.loginForm.controls;
  }

  onSubmitHandler() {
    this.loadingSubject.next(true);

    this.authService.login$({ ...this.loginForm.getRawValue() }).subscribe(
      (response) => {
        this.toastr.success('Login successfully');
        this.loginForm.reset();
        this.loadingSubject.next(false);
        this.router.navigate(['/project']);
      },
      (error) => {
        this.toastr.error(error.message);
        this.loadingSubject.next(false);
      }
    );
  }

  isInvaild(controlName: keyof typeof this.loginForm.controls): boolean {
    const control = this.loginForm.controls['email'];
    return control.errors !== null && control.dirty;
  }

  invalidClass(controlName: keyof typeof this.loginForm.controls) {
    return {
      'is-invalid': this.isInvaild(controlName),
    };
  }
}
