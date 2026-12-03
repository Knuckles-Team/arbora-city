// CITY-WORLD-R120.6
// Shop item definition

export interface ShopItem {
  itemId: string;
  name: string;
  price: number;
  sellPrice?: number;
  stock: number;
  category: string;
  description?: string;
}
