
import { AppData } from '../types';
import { INITIAL_DATA } from '../constants';

const STORAGE_KEY = 'fuel_flow_data';

export const storageService = {
  saveData: (data: AppData) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },
  loadData: (): AppData => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : INITIAL_DATA;
  },
  exportToCSV: (data: any[], fileName: string) => {
    if (data.length === 0) return;
    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(','),
      ...data.map(row => 
        headers.map(fieldName => JSON.stringify(row[fieldName] || '')).join(',')
      )
    ];
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${fileName}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },
  exportFullBackup: (data: AppData) => {
    let combinedCsv = '';
    const keys = Object.keys(data) as Array<keyof AppData>;
    
    keys.forEach(key => {
      const sectionData = data[key];
      if (Array.isArray(sectionData) && sectionData.length > 0) {
        combinedCsv += `\n### SECTION: ${key.toUpperCase()} ###\n`;
        const headers = Object.keys(sectionData[0]);
        combinedCsv += headers.join(',') + '\n';
        sectionData.forEach(row => {
          combinedCsv += headers.map(fieldName => {
            const val = row[fieldName];
            // Format nested objects or nulls
            if (val === null || val === undefined) return '""';
            if (typeof val === 'object') return JSON.stringify(JSON.stringify(val));
            return JSON.stringify(val);
          }).join(',') + '\n';
        });
        combinedCsv += '\n';
      }
    });

    if (!combinedCsv) {
        alert("No data available to export.");
        return;
    }

    const blob = new Blob([combinedCsv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `fuelflow_global_backup_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
