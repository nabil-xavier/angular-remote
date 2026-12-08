import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Product, ProductPayload } from './product.model';
import { ProductService } from './product.service';

@Component({
  selector: 'app-products',
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.css'],
})
export class ProductsComponent implements OnInit {
  products: Product[] = [];
  productForm: FormGroup;
  editingId: number | null = null;
  loading = false;
  saving = false;
  errorMessage = '';
  statusMessage = '';

  constructor(
    private fb: FormBuilder,
    private productService: ProductService
  ) {
    this.productForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(2)]],
      price: [0, [Validators.required, Validators.min(0)]],
      category: ['', Validators.required],
      description: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    this.errorMessage = '';
    this.productService.getProducts(10, 0).subscribe({
      next: (res) => {
        this.products = res.products;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load products from DummyJSON API.';
        this.loading = false;
      },
    });
  }

  onSubmit(): void {
    if (this.productForm.invalid || this.saving) {
      this.productForm.markAllAsTouched();
      return;
    }

    const payload: ProductPayload = {
      title: String(this.productForm.value.title).trim(),
      price: Number(this.productForm.value.price),
      category: String(this.productForm.value.category).trim(),
      description: String(this.productForm.value.description).trim(),
    };

    this.saving = true;
    this.errorMessage = '';
    this.statusMessage = '';

    if (this.editingId !== null) {
      const targetId = this.editingId;
      this.productService.updateProduct(targetId, payload).subscribe({
        next: (updated) => {
          this.products = this.products.map((item) =>
            item.id === targetId ? { ...item, ...updated, id: targetId } : item
          );
          this.statusMessage = `Updated product #${targetId}.`;
          this.resetForm();
          this.saving = false;
        },
        error: () => {
          this.errorMessage = `Failed to update product #${targetId}.`;
          this.saving = false;
        },
      });
    } else {
      this.productService.createProduct(payload).subscribe({
        next: (created) => {
          this.products = [created, ...this.products];
          this.statusMessage = `Created product "${created.title}".`;
          this.resetForm();
          this.saving = false;
        },
        error: () => {
          this.errorMessage = 'Failed to create product.';
          this.saving = false;
        },
      });
    }
  }

  editProduct(product: Product): void {
    this.editingId = product.id;
    this.statusMessage = '';
    this.errorMessage = '';
    this.productForm.patchValue({
      title: product.title,
      price: product.price,
      category: product.category,
      description: product.description,
    });
  }

  deleteProduct(id: number): void {
    this.errorMessage = '';
    this.statusMessage = '';
    this.productService.deleteProduct(id).subscribe({
      next: () => {
        this.products = this.products.filter((item) => item.id !== id);
        if (this.editingId === id) {
          this.resetForm();
        }
        this.statusMessage = `Deleted product #${id}.`;
      },
      error: () => {
        this.errorMessage = `Failed to delete product #${id}.`;
      },
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.productForm.reset({
      title: '',
      price: 0,
      category: '',
      description: '',
    });
  }

  toSlug(product: Product): string {
    const slug = product.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    return `${product.id}-${slug}`;
  }
}
