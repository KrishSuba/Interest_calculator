import { test, expect } from '@playwright/test';

// Define allowed duration types
type Duration = 'Daily' | 'Monthly' | 'Yearly';

// Parametrized test cases
const testCases: { principal: number; rate: number; duration: Duration }[] = [
  { principal: 1000, rate: 10, duration: 'Yearly' },
  { principal: 2500, rate: 12, duration: 'Monthly' },
  { principal: 5000, rate: 15, duration: 'Daily' },
];

test.describe('Interest Calculator', () => {
  for (const { principal, rate, duration } of testCases) {
    test(`Validate £${principal} at ${rate}% for ${duration}`, async ({ page }) => {
      // Navigate and log in
      await page.goto('http://3.8.242.61/');
      await page.getByRole('button', { name: 'Login' }).click();
      await page.getByRole('textbox', { name: 'Email' }).fill('s.subashini10@yahoo.in');
      await page.getByRole('textbox', { name: 'Password' }).fill('Ashwin1$2012*');
      await page.getByRole('button', { name: 'Log in' }).click();
      await expect(page.locator('h1')).toContainText('Interest Calculator');

      // Input principal
      await page.getByRole('slider', { name: 'Principal Amount:' }).fill(principal.toString());

      // Select interest rate
      await page.getByRole('button', { name: 'Select Interest Rate' }).click();
      await page.getByRole('checkbox', { name: `${rate}%` }).check();
      await page.getByLabel(`Selected Rate: ${rate}%`).locator('div').filter({ hasText: `${rate}%` }).click();

      // Select duration
      await page.getByRole('link', { name: duration }).click();

      // Accept consent and calculate
      await page.getByRole('checkbox', { name: 'Please accept this mandatory' }).check();
      await page.getByRole('button', { name: 'Calculate' }).click();

      // Calculate expected values
      let timeFactor: number;
      switch (duration) {
        case 'Daily':
          timeFactor = 1 / 365;
          break;
        case 'Monthly':
          timeFactor = 1 / 12;
          break;
        case 'Yearly':
          timeFactor = 1;
          break;
      }

      const expectedInterest = +(principal * rate * timeFactor / 100).toFixed(2);
      const expectedTotal = +(principal + expectedInterest).toFixed(2);

      // Validate results
      const interestText = await page.getByRole('heading', { name: 'Interest Amount:' }).textContent();
      const totalText = await page.getByRole('heading', { name: 'Total Amount with Interest:' }).textContent();

// Strip currency symbols and convert to numbers
const interestValue = Number(interestText?.replace(/[^\d.]/g, ''));
const totalValue = Number(totalText?.replace(/[^\d.]/g, ''));

      expect(Number(interestValue)).toBeCloseTo(expectedInterest, 2);
      expect(Number(totalValue)).toBeCloseTo(expectedTotal, 2);
    });
  }
});
