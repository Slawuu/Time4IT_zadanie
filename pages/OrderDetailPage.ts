import { Page, Locator, expect } from '@playwright/test';
import { WebActions } from '@lib/WebActions';
import type { OrderStatus, LabelResponse } from '../types/order';

export class OrderDetailPage {
  readonly page: Page;
  readonly webActions: WebActions;

  // Locators
  private readonly orderIdHeading: Locator;
  private readonly currentStatusBadge: Locator;
  private readonly changeStatusButton: Locator;
  private readonly statusDropdown: Locator;
  private readonly confirmStatusChangeButton: Locator;
  private readonly generateLabelButton: Locator;
  private readonly labelSection: Locator;
  private readonly trackingNumberDisplay: Locator;
  private readonly downloadLabelLink: Locator;
  private readonly actionSpinner: Locator;
  private readonly confirmationModal: Locator;

  constructor(page: Page) {
    this.page = page;
    this.webActions = new WebActions(page);

    this.orderIdHeading          = page.getByTestId('order-id-heading');
    this.currentStatusBadge      = page.getByTestId('order-status-badge');
    this.changeStatusButton      = page.getByRole('button', { name: 'Zmień status' });
    this.statusDropdown          = page.getByTestId('status-select');
    this.confirmStatusChangeButton = page.getByRole('button', { name: 'Potwierdź zmianę' });
    this.generateLabelButton     = page.getByRole('button', { name: 'Generuj etykietę' });
    this.labelSection            = page.getByTestId('label-section');
    this.trackingNumberDisplay   = page.getByTestId('tracking-number');
    this.downloadLabelLink       = page.getByTestId('download-label-link');
    this.actionSpinner           = page.getByTestId('action-spinner');
    this.confirmationModal       = page.getByTestId('confirmation-modal');
  }

  async changeOrderStatus(newStatus: OrderStatus): Promise<void> {
    await this.webActions.safeClick(this.changeStatusButton);

    await this.statusDropdown.waitFor({ state: 'visible' });
    await this.statusDropdown.selectOption({ value: newStatus });

    await this.confirmationModal.waitFor({ state: 'visible' });
    await this.webActions.safeClick(this.confirmStatusChangeButton);

    await this.actionSpinner.waitFor({ state: 'hidden', timeout: 10_000 });
  }

  async generateShippingLabel(): Promise<void> {
    await this.generateLabelButton.waitFor({ state: 'visible' });
    await expect(this.generateLabelButton).toBeEnabled();
    await this.webActions.safeClick(this.generateLabelButton);

    await this.actionSpinner.waitFor({ state: 'hidden', timeout: 15_000 });
    await this.labelSection.waitFor({ state: 'visible' });
  }

  async getLabelDetails(): Promise<Pick<LabelResponse, 'trackingNumber'>> {
    const trackingNumber = await this.trackingNumberDisplay.textContent() ?? '';
    return { trackingNumber: trackingNumber.trim() };
  }

  async expectCurrentStatus(status: OrderStatus): Promise<void> {
    await expect(this.currentStatusBadge).toHaveAttribute('data-status', status);
    await expect(this.currentStatusBadge).toBeVisible();
  }

  async expectOrderId(orderId: string): Promise<void> {
    await expect(this.orderIdHeading).toContainText(orderId);
  }

  async expectLabelGenerated(): Promise<void> {
    await expect(this.labelSection).toBeVisible();
    await expect(this.trackingNumberDisplay).not.toBeEmpty();
    await expect(this.downloadLabelLink).toBeVisible();
    await expect(this.downloadLabelLink).toHaveAttribute('href', /.+/);
  }

  async expectGenerateLabelButtonDisabled(): Promise<void> {
    await expect(this.generateLabelButton).toBeDisabled();
  }

  async expectGenerateLabelButtonEnabled(): Promise<void> {
    await expect(this.generateLabelButton).toBeEnabled();
  }

  async expectToast(message: string | RegExp): Promise<void> {
    await this.webActions.expectToast(message);
  }
}
