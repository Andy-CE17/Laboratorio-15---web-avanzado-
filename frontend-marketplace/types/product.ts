export interface Category { id: number; nombre: string }
export interface Product {
  id: number; nombre: string; precio: string; descripcion: string | null;
  CategoryId: number | null; ImageUrl: string | null; Category?: Category | null;
}
export interface ApiResponse<T> { success: boolean; data?: T; message?: string }
export interface User { id: number; nombre: string; email: string; role: 'CUSTOMER' | 'ADMIN' }
