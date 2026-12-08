import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Product, ProductsResponse } from '../products/product.model';

interface CategoryCount {
  name: string;
  count: number;
}

@Component({
  selector: 'app-summary',
  templateUrl: './summary.component.html',
})
export class SummaryComponent implements OnInit {
  loading = false;
  errorMessage = '';
  totalProducts = 0;
  averagePrice = 0;
  totalStock = 0;
  categories: CategoryCount[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loading = true;
    this.http.get<ProductsResponse>('https://dummyjson.com/products?limit=0').subscribe({
      next: (res) => {
        this.computeSummary(res.products, res.total);
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load products summary.';
        this.loading = false;
      },
    });
  }

  private computeSummary(products: Product[], total: number): void {
    this.totalProducts = total;
    if (products.length === 0) return;

    let priceSum = 0;
    let stockSum = 0;
    const categoryMap = new Map<string, number>();

    for (const p of products) {
      priceSum += p.price || 0;
      stockSum += p.stock || 0;
      categoryMap.set(p.category, (categoryMap.get(p.category) || 0) + 1);
    }

    this.averagePrice = Math.round((priceSum / products.length) * 100) / 100;
    this.totalStock = stockSum;
    this.categories = Array.from(categoryMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }
}
