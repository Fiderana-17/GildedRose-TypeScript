export class Item {
  name: string;
  sellIn: number;
  quality: number;

  constructor(name, sellIn, quality) {
    this.name = name;
    this.sellIn = sellIn;
    this.quality = quality;
  }
}

const AGED_BRIE = 'Aged Brie';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const BACKSTAGE_PASS = 'Backstage passes to a TAFKAL80ETC concert';
const CONJURED_PREFIX = 'Conjured';

const MIN_QUALITY = 0;
const MAX_QUALITY = 50;

export class GildedRose {
  items: Array<Item>;

  constructor(items = [] as Array<Item>) {
    this.items = items;
  }

  updateQuality(): Array<Item> {
    for (const item of this.items) {
      this.updateItem(item);
    }

    return this.items;
  }

  private updateItem(item: Item): void {
    if (this.isConjured(item)) {
      this.updateConjuredItem(item);
      return;
    }

    if (this.isSulfuras(item)) {
      return;
    }

    if (this.isAgedBrie(item)) {
      this.updateAgedBrie(item);
      return;
    }

    if (this.isBackstagePass(item)) {
      this.updateBackstagePass(item);
      return;
    }

    this.updateNormalItem(item);
  }

  private updateNormalItem(item: Item): void {
    this.decreaseQuality(item);
    item.sellIn -= 1;

    if (item.sellIn < 0) {
      this.decreaseQuality(item);
    }
  }

  private updateAgedBrie(item: Item): void {
    this.increaseQuality(item);
    item.sellIn -= 1;

    if (item.sellIn < 0) {
      this.increaseQuality(item);
    }
  }

  private updateBackstagePass(item: Item): void {
    this.increaseQuality(item);

    if (item.sellIn < 11) {
      this.increaseQuality(item);
    }

    if (item.sellIn < 6) {
      this.increaseQuality(item);
    }

    item.sellIn -= 1;

    if (item.sellIn < 0) {
      item.quality = MIN_QUALITY;
    }
  }

  private updateConjuredItem(item: Item): void {
    const qualityLoss = item.sellIn > 0 ? 2 : 4;
    item.quality = Math.max(MIN_QUALITY, item.quality - qualityLoss);
    item.sellIn -= 1;
  }

  private increaseQuality(item: Item): void {
    if (item.quality < MAX_QUALITY) {
      item.quality += 1;
    }
  }

  private decreaseQuality(item: Item): void {
    if (item.quality > MIN_QUALITY) {
      item.quality -= 1;
    }
  }

  private isAgedBrie(item: Item): boolean {
    return item.name === AGED_BRIE;
  }

  private isSulfuras(item: Item): boolean {
    return item.name === SULFURAS;
  }

  private isBackstagePass(item: Item): boolean {
    return item.name === BACKSTAGE_PASS;
  }

  private isConjured(item: Item): boolean {
    return item.name.indexOf(CONJURED_PREFIX) === 0;
  }
}
