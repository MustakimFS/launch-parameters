import { describe, expect, it } from 'vitest';

import { formatPlaceName } from './lookup';

describe('formatPlaceName', () => {
  it('joins the locality and the country', () => {
    expect(formatPlaceName({ city: 'Chennai', country: 'India' }, undefined)).toBe(
      'Chennai, India',
    );
  });

  it('falls back through the locality fields', () => {
    expect(
      formatPlaceName({ state: 'Florida', country: 'United States' }, undefined),
    ).toBe('Florida, United States');
  });

  it('uses the display name when there is no address', () => {
    expect(formatPlaceName(undefined, 'A remote place')).toBe('A remote place');
  });

  it('returns null when nothing is available', () => {
    expect(formatPlaceName(undefined, undefined)).toBeNull();
  });
});
