export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  brand?: string;
  stock?: number;
}

export interface ProductPayload {
  title: string;
  description: string;
  price: number;
  category: string;
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}
