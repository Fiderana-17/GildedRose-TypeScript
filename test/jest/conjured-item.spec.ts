import { GildedRose, Item } from '@/gilded-rose';

/**
 * Expected behavior of Conjured items, as required by the kata.
 *
 * The initial production code does not handle Conjured items yet, so these
 * tests are expected to fail until the feature is implemented. They are kept
 * apart from the characterization tests on purpose.
 */

const CONJURED_ITEM = 'Conjured Mana Cake';

type Case = [description: string, sellIn: number, quality: number, expectedSellIn: number, expectedQuality: number];

describe('Conjured items', () => {
  const cases: Case[] = [
    ['before expiration: loses two quality points', 5, 10, 4, 8],
    ['on the last selling day: loses two quality points', 1, 10, 0, 8],
    ['after expiration: loses four quality points', 0, 10, -1, 6],
    ['quality never goes below zero before expiration', 5, 1, 4, 0],
    ['quality never goes below zero after expiration', 0, 1, -1, 0],
  ];

  it.each(cases)('%s', (_description, sellIn, quality, expectedSellIn, expectedQuality) => {
    const item = new Item(CONJURED_ITEM, sellIn, quality);
    new GildedRose([item]).updateQuality();

    expect(item.sellIn).toBe(expectedSellIn);
    expect(item.quality).toBe(expectedQuality);
  });

  it('recognizes any item whose name starts with "Conjured"', () => {
    const item = new Item('Conjured Dark Blade', 5, 10);
    new GildedRose([item]).updateQuality();

    expect(item.sellIn).toBe(4);
    expect(item.quality).toBe(8);
  });
});
