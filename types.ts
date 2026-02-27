export enum OrderStatus {
  RECEIVED = 'Recebido',
  ANALYZING = 'Em Análise',
  WAITING_PARTS = 'Aguardando Peça',
  IN_MAINTENANCE = 'Em Manutenção',
  FINISHED = 'Finalizado',
  DELIVERED = 'Entregue'
}

export enum PaymentMethod {
  CASH = 'Dinheiro',
  PIX = 'PIX',
  CREDIT_CARD = 'Cartão de Crédito',
  DEBIT_CARD = 'Cartão de Débito',
  INSTALLMENTS = 'Parcelado'
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  cpf?: string;
  email?: string;
}

export interface Device {
  brand: string;
  model: string;
  color: string;
  imei: string;
  password?: string;
  physicalCondition: string[]; // e.g., ['Arranhado', 'Tela Trincada']
  defectsReported: string;
}

export interface ServiceItem {
  id: string;
  description: string;
  price: number;
}

export interface ServiceOrder {
  id: string;
  customer: Customer;
  device: Device;
  
  // Technical details
  diagnosis: string;
  servicesPerformed: ServiceItem[];
  partsUsed: string[]; // Simple list for now
  
  // Financials
  partsCost: number;
  laborCost: number;
  totalValue: number;
  paymentMethod?: PaymentMethod;
  installments?: number;
  
  // Meta
  status: OrderStatus;
  createdAt: string; // ISO Date
  finishedAt?: string; // ISO Date
  warrantyDays: number;
  observations?: string;
}

export interface DashboardStats {
  totalOrders: number;
  activeOrders: number;
  revenue: number;
  completedThisMonth: number;
}

export interface ShopSettings {
  shopName: string;
  cnpj: string;
  address: string;
  phone: string;
  email: string;
  defaultWarrantyDays: number;
  customTerms: string;
}