
import React from 'react';
import { AppData } from './types';

export const INITIAL_DATA: AppData = {
  stations: [
    { id: 's-001', name: 'Main City Station', location: 'Downtown Hub', code: 'MCS-01' },
    { id: 's-002', name: 'Highway Express', location: 'Exit 45 North', code: 'HWE-02' }
  ],
  tanks: [
    { id: 't1', stationId: 's-001', name: 'City Petrol T1', fuelType: 'Petrol', capacity: 20000, currentVolume: 0, salePrice: 280, averageCost: 0 },
    { id: 't2', stationId: 's-001', name: 'City Diesel T2', fuelType: 'Diesel', capacity: 15000, currentVolume: 0, salePrice: 290, averageCost: 0 },
    { id: 't3', stationId: 's-002', name: 'HW Petrol T1', fuelType: 'Petrol', capacity: 30000, currentVolume: 0, salePrice: 285, averageCost: 0 },
  ],
  nozzles: [
    { id: 'n1', name: 'P-Nozzle 1', tankId: 't1' },
    { id: 'n2', name: 'P-Nozzle 2', tankId: 't1' },
    { id: 'n3', name: 'D-Nozzle 1', tankId: 't2' },
    { id: 'n4', name: 'HW-P-Nozzle 1', tankId: 't3' },
  ],
  accounts: [
    { id: 'a1', name: 'General Cash Customer', type: 'Customer', balance: 0 },
    { id: 'acc-s1', name: 'Shell International', type: 'Supplier', balance: 0 },
  ],
  purchases: [],
  sales: [],
  transfers: [],
  ledger: [],
  users: [
    {
      id: 'u-admin',
      username: 'admin',
      password: 'admin',
      fullName: 'Head Administrator',
      email: 'admin@fuelflow.pro',
      role: 'admin',
      active: true,
      createdAt: new Date().toISOString()
    }
  ]
};

export const FUEL_TYPES = ['Petrol', 'Diesel', 'Hi-Octane'] as const;
