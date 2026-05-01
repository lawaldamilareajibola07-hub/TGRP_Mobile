// services/api.js - Clean mock data, no AsyncStorage, no duplicates

const MOCK_PRODUCTS = [
  { id: 1, name: 'iPhone 15 Pro', price: 1099, image: 'https://picsum.photos/id/0/400/300', description: 'A17 Pro chip, titanium design.' },
  { id: 2, name: 'Samsung Galaxy S24', price: 999, image: 'https://picsum.photos/id/1/400/300', description: 'AI powered, 200MP camera.' },
  { id: 3, name: 'Sony WH-1000XM5', price: 399, image: 'https://picsum.photos/id/2/400/300', description: 'Industry-leading noise cancellation.' },
  { id: 4, name: 'MacBook Air M3', price: 1299, image: 'https://picsum.photos/id/3/400/300', description: 'Supercharged by M3.' },
  { id: 5, name: 'iPad Pro', price: 799, image: 'https://picsum.photos/id/4/400/300', description: 'Ultimate iPad experience.' },
  { id: 6, name: 'Google Pixel 8', price: 699, image: 'https://picsum.photos/id/5/400/300', description: 'Pure Android, amazing camera.' },
];

export const getProducts = () => Promise.resolve({ data: MOCK_PRODUCTS });
export const loginUser = (data) => Promise.resolve({ data: { user: { email: data.email }, token: 'mock-token' } });
export const registerUser = (data) => Promise.resolve({ data: { user: data, token: 'mock-token' } });