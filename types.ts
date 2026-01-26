
export type FuelType = 'Petrol' | 'Diesel' | 'Hi-Octane';
export type AccountType = 'Customer' | 'Supplier';
export type UserRole = 'admin' | 'operator';

export interface User {
  id: string;
  username: string;
  password?: string;
  fullName: string;
  email: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
  stationId?: string; // Associated station for operators
}

export interface FuelStation {
  id: string;
  name: string;
  location: string;
  code: string;
}

export interface Tank {
  id: string;
  stationId: string;
  name: string;
  fuelType: FuelType;
  capacity: number;
  currentVolume: number;
  salePrice: number;
  averageCost: number; // New field for profit calculation
}

export interface Nozzle {
  id: string;
  tankId: string;
  name: string;
}

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  phone?: string;
}

export interface Transaction {
  id: string;
  date: string;
  accountId: string;
  amount: number;
  type: 'Credit' | 'Debit';
  description: string;
  source: 'System' | 'Manual';
}

export interface Purchase {
  id: string;
  date: string;
  stationId: string;
  tankId: string;
  supplierId: string;
  quantity: number;
  purchasePrice: number;
  salePrice: number;
}

export interface Sale {
  id: string;
  date: string;
  stationId: string;
  nozzleId: string;
  customerId: string;
  quantity: number;
  price: number;
  total: number;
  costAtSale: number; // New field for profit calculation
}

export interface Transfer {
  id: string;
  date: string;
  fromTankId: string;
  toTankId: string;
  quantity: number;
}

export interface AppData {
  stations: FuelStation[];
  tanks: Tank[];
  nozzles: Nozzle[];
  accounts: Account[];
  purchases: Purchase[];
  sales: Sale[];
  transfers: Transfer[];
  ledger: Transaction[];
  users: User[];
}
