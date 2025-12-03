import { Product, Transaction, Category, Supplier, User, Role } from '../types';

// Initial Mock Data
const INITIAL_PRODUCTS: Product[] = [
  { id: '1', name: 'Organic Bananas', barcode: '94001', category: 'Produce', price: 0.79, costPrice: 0.50, stock: 150, minStockLevel: 20, image: 'https://images.unsplash.com/photo-1603833665858-e61d17a86224?auto=format&fit=crop&w=300&q=80' },
  { id: '2', name: 'Sourdough Bread', barcode: '10023', category: 'Bakery', price: 4.50, costPrice: 2.00, stock: 12, minStockLevel: 5, image: 'https://images.unsplash.com/photo-1585478259715-876a6a81ae08?auto=format&fit=crop&w=300&q=80' },
  { id: '3', name: 'Whole Milk', barcode: '20045', category: 'Dairy', price: 3.20, costPrice: 2.10, stock: 40, minStockLevel: 10, image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=300&q=80' },
  { id: '4', name: 'Eggs (Dozen)', barcode: '20046', category: 'Dairy', price: 5.00, costPrice: 3.50, stock: 8, minStockLevel: 10, image: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=300&q=80' },
  { id: '5', name: 'Avocado', barcode: '94002', category: 'Produce', price: 1.50, costPrice: 0.90, stock: 45, minStockLevel: 10, image: 'https://images.unsplash.com/photo-1523049673856-38866de6c069?auto=format&fit=crop&w=300&q=80' },
];

const INITIAL_USERS: User[] = [
  { id: 'admin-1', name: 'John Admin', email: 'admin@grocer.com', role: 'admin', password: 'admin' },
  { id: 'cust-1', name: 'Alice Customer', email: 'alice@gmail.com', role: 'customer', password: '123' }
];

const INITIAL_CATEGORIES: Category[] = [
  { id: '1', name: 'Produce' },
  { id: '2', name: 'Bakery' },
  { id: '3', name: 'Dairy' },
  { id: '4', name: 'Snacks' },
];

export const StorageService = {
  getProducts: (): Product[] => {
    const data = localStorage.getItem('pos_products');
    return data ? JSON.parse(data) : INITIAL_PRODUCTS;
  },
  saveProducts: (products: Product[]) => {
    localStorage.setItem('pos_products', JSON.stringify(products));
  },
  getUsers: (): User[] => {
    const data = localStorage.getItem('pos_users');
    return data ? JSON.parse(data) : INITIAL_USERS;
  },
  saveUser: (user: User) => {
    const users = StorageService.getUsers();
    users.push(user);
    localStorage.setItem('pos_users', JSON.stringify(users));
  },
  getTransactions: (): Transaction[] => {
    const data = localStorage.getItem('pos_transactions');
    return data ? JSON.parse(data) : [];
  },
  saveTransaction: (transaction: Transaction) => {
    const transactions = StorageService.getTransactions();
    transactions.push(transaction);
    localStorage.setItem('pos_transactions', JSON.stringify(transactions));
    
    // Update stock
    const products = StorageService.getProducts();
    transaction.items.forEach(item => {
      const productIndex = products.findIndex(p => p.id === item.id);
      if (productIndex > -1) {
        products[productIndex].stock -= item.quantity;
      }
    });
    StorageService.saveProducts(products);
  },
  getCategories: (): Category[] => {
    const data = localStorage.getItem('pos_categories');
    return data ? JSON.parse(data) : INITIAL_CATEGORIES;
  }
};
