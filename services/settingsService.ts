import { ShopSettings } from '../types';

const API_URL = '/api/settings';

export const DEFAULT_SETTINGS: ShopSettings = {
  shopName: 'IPhone Help',
  cnpj: '00.000.000/0001-00',
  address: 'Rua da Tecnologia, 123 - Centro',
  phone: '(11) 99999-9999',
  email: 'contato@iphonehelp.com.br',
  defaultWarrantyDays: 90,
  customTerms: 'A garantia cobre apenas as peças substituídas e o serviço executado. Não cobre danos por líquidos ou quedas.'
};

export const getSettings = async (): Promise<ShopSettings> => {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error('Failed to fetch settings');
    return await response.json();
  } catch (error) {
    console.error('Error fetching settings:', error);
    return DEFAULT_SETTINGS;
  }
};

export const saveSettings = async (settings: ShopSettings): Promise<void> => {
  try {
    await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
  } catch (error) {
    console.error('Error saving settings:', error);
    throw error;
  }
};
