import { describe, expect, it } from 'vitest';
import { isToggleEnabled, newUiHref } from '@/lib/newUiUrl';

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

describe('newUiHref', () => {
  it('keeps the path and query string as they are', () => {
    expect(newUiHref('/dashboard/pricetrend', '?q=hdpe')).toMatch(/\/dashboard\/pricetrend\?q=hdpe$/);
  });
});
