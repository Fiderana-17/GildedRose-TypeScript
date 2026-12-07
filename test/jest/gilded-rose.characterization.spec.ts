import { GildedRose, Item } from '@/gilded-rose';

/**
 * Characterization tests: they describe the behavior of the current
 * implementation before any refactoring. They must not encode wishes
 * about how the code ought to behave.
 */

const NORMAL_ITEM = '+5 Dexterity Vest';
const AGED_BRIE = 'Aged Brie';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const BACKSTAGE_PASSES = 'Backstage passes to a TAFKAL80ETC concert';

type Case = [description: string, sellIn: number, quality: number, expectedSellIn: number, expectedQuality: number];

function updateItem(name: string, sellIn: number, quality: number): Item {
  const item = new Item(name, sellIn, quality);
  new GildedRose([item]).updateQuality();
  return item;
}

function expectItemState(item: Item, expectedSellIn: number, expectedQuality: number): void {
  expect(item.sellIn).toBe(expectedSellIn);
  expect(item.quality).toBe(expectedQuality);
}

describe('Gilded Rose characterization', () => {
  describe('normal items', () => {
    const cases: Case[] = [
      ['before expiration: loses one quality point', 10, 20, 9, 19],
      ['on the last selling day: loses one quality point', 1, 20, 0, 19],
      ['after expiration: loses two quality points', 0, 10, -1, 8],
      ['quality never goes below zero before expiration', 10, 0, 9, 0],
      ['quality never goes below zero after expiration', -5, 1, -6, 0],
    ];

    it.each(cases)('%s', (_description, sellIn, quality, expectedSellIn, expectedQuality) => {
      const item = updateItem(NORMAL_ITEM, sellIn, quality);
      expectItemState(item, expectedSellIn, expectedQuality);
    });
  });

  describe('Aged Brie', () => {
    const cases: Case[] = [
      ['before expiration: gains one quality point', 10, 20, 9, 21],
      ['after expiration: gains two quality points', 0, 20, -1, 22],
      ['quality is capped at fifty before expiration', 5, 49, 4, 50],
      ['quality never exceeds fifty after expiration', 0, 50, -1, 50],
    ];

    it.each(cases)('%s', (_description, sellIn, quality, expectedSellIn, expectedQuality) => {
      const item = updateItem(AGED_BRIE, sellIn, quality);
      expectItemState(item, expectedSellIn, expectedQuality);
    });
  });

  describe('Sulfuras', () => {
    const cases: Array<[description: string, sellIn: number, expectedSellIn: number]> = [
      ['with a positive sellIn', 10, 10],
      ['on the last selling day', 0, 0],
      ['with an already negative sellIn', -1, -1],
    ];

    it.each(cases)('%s', (_description, sellIn, expectedSellIn) => {
      const item = updateItem(SULFURAS, sellIn, 80);
      expectItemState(item, expectedSellIn, 80);
    });
  });

  describe('Backstage passes', () => {
    const cases: Case[] = [
      ['more than ten days left: gains one quality point', 15, 20, 14, 21],
      ['exactly eleven days left: gains one quality point', 11, 20, 10, 21],
      ['exactly ten days left: gains two quality points', 10, 20, 9, 22],
      ['exactly six days left: gains two quality points', 6, 20, 5, 22],
      ['exactly five days left: gains three quality points', 5, 20, 4, 23],
      ['one day left: gains three quality points', 1, 20, 0, 23],
      ['concert day: quality falls to zero', 0, 20, -1, 0],
      ['after the concert: quality stays at zero', -1, 20, -2, 0],
      ['quality is capped at fifty with ten days left', 10, 49, 9, 50],
      ['quality is capped at fifty with five days left', 5, 49, 4, 50],
    ];

    it.each(cases)('%s', (_description, sellIn, quality, expectedSellIn, expectedQuality) => {
      const item = updateItem(BACKSTAGE_PASSES, sellIn, quality);
      expectItemState(item, expectedSellIn, expectedQuality);
    });
  });

  it('updates every item of the inventory independently', () => {
    const items = [
      new Item(NORMAL_ITEM, 10, 20),
      new Item(AGED_BRIE, 2, 0),
      new Item(SULFURAS, 0, 80),
      new Item(BACKSTAGE_PASSES, 5, 49),
      new Item(NORMAL_ITEM, 0, 5),
    ];

    new GildedRose(items).updateQuality();

    expectItemState(items[0], 9, 19);
    expectItemState(items[1], 1, 1);
    expectItemState(items[2], 0, 80);
    expectItemState(items[3], 4, 50);
    expectItemState(items[4], -1, 3);
  });
});
