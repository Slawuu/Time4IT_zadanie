import { Page, Locator, expect } from '@playwright/test';
import { WebActions } from '@lib/WebActions';

export class OrdersListPage {
  readonly page: Page;
  readonly webActions: WebActions;

  // Locators
  private readonly searchInput: Locator;
  private readonly searchButton: Locator;
  private readonly ordersTable: Locator;
  private readonly tableRows: Locator;
  private readonly emptyStateMessage: Locator;
  private readonly loadingSpinner: Locator;
  private readonly paginationInfo: Locator;

  constructor(page: Page) {
    this.page = page;
    this.webActions = new WebActions(page);

    this.searchInput      = page.getByTestId('order-search-input');
    this.searchButton     = page.getByTestId('order-search-button');
    this.ordersTable      = page.getByRole('table', { name: 'Zamówienia' });
    this.tableRows        = page.getByTestId('order-row');
    this.emptyStateMessage = page.getByTestId('orders-empty-state');
    this.loadingSpinner   = page.getByTestId('orders-loading');
    this.paginationInfo   = page.getByTestId('pagination-info');
  }

  async navigate(): Promise<void> {
    await this.page.goto('/orders');
    await this.webActions.waitForPageReady();
    await this.waitForTableLoaded();
  }

  async searchOrderById(orderId: string): Promise<void> {
    await this.searchInput.fill(orderId);
    await this.searchButton.click();
    await this.waitForTableLoaded();
  }

  async openFirstResult(): Promise<void> {
    const count = await this.tableRows.count();
    if (count === 0) {
      throw new Error('Brak wyników w tabeli zamówień – nie można otworzyć zamówienia.');
    }
    await this.tableRows.first().click();
    await this.page.waitForURL(/\/orders\/.+/);
  }

  private async waitForTableLoaded(): Promise<void> {
    await this.loadingSpinner.waitFor({ state: 'hidden', timeout: 10_000 });
    await this.ordersTable.waitFor({ state: 'visible' });
  }

  async expectResultCount(expectedCount: number): Promise<void> {
    await expect(this.tableRows).toHaveCount(expectedCount);
  }

  async expectOrderIdVisible(orderId: string): Promise<void> {
    const row = this.tableRows.filter({ hasText: orderId });
    await expect(row).toBeVisible();
  }

  async expectEmptyState(): Promise<void> {
    await expect(this.emptyStateMessage).toBeVisible();
    await expect(this.tableRows).toHaveCount(0);
  }
}
