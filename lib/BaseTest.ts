import { test as baseTest } from '@playwright/test';
import { WebActions } from '@lib/WebActions';
import { LoginPage } from '@pages/LoginPage';
import { OrdersListPage } from '@pages/OrdersListPage';
import { OrderDetailPage } from '@pages/OrderDetailPage';

// Rozszerzamy obiekt `test` z Playwrighta o nasze własne Fixtures
const test = baseTest.extend<{
    webActions: WebActions;
    loginPage: LoginPage;
    ordersListPage: OrdersListPage;
    orderDetailPage: OrderDetailPage;
}>({
    webActions: async ({ page }, use) => {
        await use(new WebActions(page));
    },
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },
    ordersListPage: async ({ page }, use) => {
        await use(new OrdersListPage(page));
    },
    orderDetailPage: async ({ page }, use) => {
        await use(new OrderDetailPage(page));
    }
});

export default test;
