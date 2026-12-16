import { describe, expect, it } from 'vitest';
import { isToggleEnabled, newUiHref, newUiPath } from '@/lib/newUiUrl';

describe('isToggleEnabled', () => {
  it('is on only for the text "true"', () => {
    expect(isToggleEnabled('true')).toBe(true);
    expect(isToggleEnabled('TRUE')).toBe(true);
    expect(isToggleEnabled(' true ')).toBe(true);
  });

  it('is off when false, unset, empty or anything else', () => {
    expect(isToggleEnabled('false')).toBe(false);
    expect(isToggleEnabled(undefined)).toBe(false);
    expect(isToggleEnabled('')).toBe(false);
    expect(isToggleEnabled('1')).toBe(false);
    expect(isToggleEnabled('yes')).toBe(false);
  });
});

describe('newUiPath', () => {
  it('maps the account screens', () => {
    expect(newUiPath('/dashboard/profile')).toBe('/dashboard/price-intelligence/account/profile');
    expect(newUiPath('/dashboard/change-password')).toBe('/dashboard/price-intelligence/account/change-password');
    expect(newUiPath('/dashboard/managesubscription')).toBe('/dashboard/price-intelligence/account/manage-subscription');
  });

  it('maps the dashboard home to the new dashboard', () => {
    expect(newUiPath('/dashboard/index')).toBe('/dashboard/price-intelligence/index');
    expect(newUiPath('/dashboard/index/')).toBe('/dashboard/price-intelligence/index');
  });

  it('maps a product page to the new product page', () => {
    expect(newUiPath('/price-trend-dashboard/hdpe-hhm5502bn')).toBe('/dashboard/price-intelligence/price-trends/hdpe-hhm5502bn');
  });

  it('sends every other screen to Explore Products', () => {
    for (const path of ['/dashboard/pricetrend', '/dashboard/my-alerts', '/costmodel/x']) {
      expect(newUiPath(path)).toBe('/dashboard/price-intelligence/explore-products');
    }
  });
});

describe('newUiHref', () => {
  it('ends with the mapped path', () => {
    expect(newUiHref('/dashboard/pricetrend')).toMatch(/\/dashboard\/price-intelligence\/explore-products$/);
  });
});
