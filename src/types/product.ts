export interface Product {
  id: string;
  name: string;
  category: string;
  barcode: string;
  price: number;
  cost: number;
  safetyStock: number;
  unit: string;
  image?: string;
  supplier: string;
  leadTime: number;
}

export interface ProductCategory {
  id: string;
  name: string;
  parentId?: string;
  sort: number;
}
