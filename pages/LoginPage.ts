import { Page, Locator, expect } from '@playwright/test';
import { WebActions } from '@lib/WebActions';

export class LoginPage {
  readonly page: Page;
  readonly webActions: WebActions;

  // Locators
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly submitButton: Locator;
  private readonly errorMessage: Locator;
  private readonly twoFactorModal: Locator;

  constructor(page: Page) {
    this.page = page;
    this.webActions = new WebActions(page);

    this.emailInput    = page.getByLabel('Email');
    this.passwordInput = page.getByLabel('Hasło');
    this.submitButton  = page.getByRole('button', { name: 'Zaloguj się' });
    this.errorMessage  = page.getByTestId('login-error');
    this.twoFactorModal = page.getByTestId('2fa-modal');
  }

  async navigate(): Promise<void> {
    await this.page.goto('/login');
    await this.webActions.waitForPageReady();
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.webActions.safeClick(this.submitButton);
  }

  async expectLoginError(message: string): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toContainText(message);
  }

  async expectRedirectToDashboard(): Promise<void> {
    await this.webActions.expectUrlContains('/dashboard');
  }

  async expectTwoFactorPrompt(): Promise<void> {
    await expect(this.twoFactorModal).toBeVisible();
  }
}
