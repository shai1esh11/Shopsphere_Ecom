import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface SignupDetails {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export class SignupPage extends BasePage {
  readonly firstNameInput = this.page.getByTestId('signup-firstname-input');
  readonly lastNameInput = this.page.getByTestId('signup-lastname-input');
  readonly emailInput = this.page.getByTestId('signup-email-input');
  readonly passwordInput = this.page.getByTestId('signup-password-input');
  readonly submitButton = this.page.getByTestId('signup-submit-button');
  readonly errorMessage = this.page.getByTestId('signup-error');

  constructor(page: Page) {
    super(page);
  }

  async open() {
    await this.goto('/signup');
  }

  async signup(details: SignupDetails) {
    await this.firstNameInput.fill(details.firstName);
    await this.lastNameInput.fill(details.lastName);
    await this.emailInput.fill(details.email);
    await this.passwordInput.fill(details.password);
    await this.submitButton.click();
  }
}
