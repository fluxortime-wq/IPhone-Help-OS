import { OrderStatus, ServiceOrder, PaymentMethod } from './types';

export const PHYSICAL_CONDITIONS = [
  'Tela Trincada',
  'Arranhões na Carcaça',
  'Botão Home com Defeito',
  'Câmera Quebrada',
  'Oxidação',
  'Amassados',
  'Sem Gaveta Chip'
];

export const SERVICE_TYPES = [
  'Troca de Tela',
  'Troca de Bateria',
  'Desoxidação',
  'Reparo em Placa',
  'Troca de Conector de Carga',
  'Atualização de Software',
  'Backup de Dados',
  'Limpeza Interna'
];

export const INITIAL_ORDERS: ServiceOrder[] = [
  {
    id: '001',
    customer: {
      id: 'c1',
      name: 'Maria Silva',
      phone: '(11) 99999-1234',
      email: 'maria@example.com'
    },
    device: {
      brand: 'Apple',
      model: 'iPhone 13',
      color: 'Midnight',
      imei: '356789012345678',
      physicalCondition: ['Tela Trincada'],
      defectsReported: 'Touch não funciona em algumas áreas'
    },
    diagnosis: 'Display danificado por impacto',
    servicesPerformed: [{ id: 's1', description: 'Troca de Tela Original', price: 1200 }],
    partsUsed: ['Display iPhone 13 Original'],
    partsCost: 800,
    laborCost: 400,
    totalValue: 1200,
    status: OrderStatus.FINISHED,
    createdAt: '2023-10-01T10:00:00Z',
    finishedAt: '2023-10-02T14:00:00Z',
    warrantyDays: 90,
    paymentMethod: PaymentMethod.PIX
  },
  {
    id: '002',
    customer: {
      id: 'c2',
      name: 'João Souza',
      phone: '(11) 98888-5678',
      cpf: '123.456.789-00'
    },
    device: {
      brand: 'Samsung',
      model: 'Galaxy S22',
      color: 'Branco',
      imei: '888777666555444',
      physicalCondition: ['Arranhões na Carcaça'],
      defectsReported: 'Não carrega'
    },
    diagnosis: 'Conector de carga obstruído e oxidado',
    servicesPerformed: [],
    partsUsed: [],
    partsCost: 0,
    laborCost: 0,
    totalValue: 0,
    status: OrderStatus.ANALYZING,
    createdAt: '2023-10-05T09:30:00Z',
    warrantyDays: 90
  },
  {
    id: '003',
    customer: {
      id: 'c3',
      name: 'Carlos Pereira',
      phone: '(21) 97777-1111'
    },
    device: {
      brand: 'Apple',
      model: 'iPhone 11',
      color: 'Roxo',
      imei: '111222333444555',
      physicalCondition: [],
      defectsReported: 'Bateria drenando rápido'
    },
    diagnosis: 'Saúde da bateria em 74%',
    servicesPerformed: [{ id: 's2', description: 'Troca de Bateria', price: 350 }],
    partsUsed: ['Bateria Premium iPhone 11'],
    partsCost: 150,
    laborCost: 200,
    totalValue: 350,
    status: OrderStatus.WAITING_PARTS,
    createdAt: '2023-10-06T11:00:00Z',
    warrantyDays: 90
  }
];