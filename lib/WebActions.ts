import { Page, Locator, expect } from '@playwright/test';

/**
 * WebActions - Common wrapper for Playwright actions, 
 * abstracting away boilerplate logic (like waits, scrolling, etc.).
 * Derived from reference boilerplate.
 */
export class WebActions {
    readonly page: Page;

    constructor(page: Page) {
        this.page = page;
    }

    /**
     * Czeka na pełne załadowanie strony (networkidle + hydration).
     */
    async waitForPageReady(): Promise<void> {
        await this.page.waitForLoadState('domcontentloaded');
        await this.page.waitForLoadState('networkidle');
    }

    /**
     * Bezpieczne kliknięcie – czeka na element, scrolluje do niego, klika.
     */
    async safeClick(locator: Locator): Promise<void> {
        await locator.waitFor({ state: 'visible' });
        await locator.scrollIntoViewIfNeeded();
        await locator.click();
    }

    /**
     * Weryfikuje toast/snackbar notification po akcji.
     */
    async expectToast(message: string | RegExp): Promise<void> {
        const toast = this.page.getByRole('alert');
        await expect(toast).toBeVisible({ timeout: 5_000 });
        await expect(toast).toContainText(message);
    }

    /**
     * Sprawdza czy URL zawiera oczekiwany fragment (guard po nawigacji).
     */
    async expectUrlContains(fragment: string): Promise<void> {
        await expect(this.page).toHaveURL(new RegExp(fragment));
    }
}
