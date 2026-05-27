import test from '@lib/BaseTest';
import { expect } from '@playwright/test';

test.describe('Order Processing Flow (OMS SaaS)', () => {
  const MOCK_ORDER_ID = `ORD-${Date.now()}`;
  const VALID_USER = process.env.QA_USER_EMAIL || 'qa@time4it.com';
  const VALID_PASS = process.env.QA_USER_PASS || 'SecretP@ssw0rd';

  test('powinno pomyślnie zmienić status na awaiting_shipment i wygenerować etykietę kurierską', async ({ loginPage, ordersListPage, orderDetailPage }) => {
    
    // Krok 1: Logowanie do systemu
    await test.step('Logowanie do systemu', async () => {
      await loginPage.navigate();
      await loginPage.login(VALID_USER, VALID_PASS);
      await loginPage.expectRedirectToDashboard();
    });

    // Krok 2: Wejście w listę zamówień
    await test.step('Nawigacja do listy zamówień', async () => {
      await ordersListPage.navigate();
    });

    // Krok 3: Wyszukanie zamówienia po ID
    await test.step(`Wyszukanie zamówienia o ID: ${MOCK_ORDER_ID}`, async () => {
      await ordersListPage.searchOrderById(MOCK_ORDER_ID);
      await ordersListPage.expectOrderIdVisible(MOCK_ORDER_ID);
      await ordersListPage.openFirstResult();
    });

    // Krok 4: Zmiana statusu zamówienia
    await test.step('Zmiana statusu na "awaiting_shipment"', async () => {
      await orderDetailPage.expectOrderId(MOCK_ORDER_ID);
      await orderDetailPage.changeOrderStatus('awaiting_shipment');
      await orderDetailPage.expectCurrentStatus('awaiting_shipment');
      await orderDetailPage.expectToast(/Status zaktualizowany/);
    });

    // Krok 5: Wygenerowanie etykiety
    await test.step('Generowanie etykiety kurierskiej', async () => {
      await orderDetailPage.expectGenerateLabelButtonEnabled();
      await orderDetailPage.generateShippingLabel();
    });

    // Krok 6: Sprawdzenie poprawnego rezultatu / komunikatu
    await test.step('Weryfikacja wygenerowanej etykiety', async () => {
      await orderDetailPage.expectLabelGenerated();
      await orderDetailPage.expectToast(/Etykieta wygenerowana pomyślnie/);
      
      const labelData = await orderDetailPage.getLabelDetails();
      expect(labelData.trackingNumber).toMatch(/^[A-Z0-9]+$/);
    });
  });
});
