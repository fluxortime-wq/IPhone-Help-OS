import React, { useState, useEffect } from 'react';
import { Save, X, Plus, Trash, Smartphone, User, Wrench, CreditCard } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { ServiceOrder, OrderStatus, PaymentMethod, ServiceItem } from '../types';
import { generateOrderId, saveOrder, getOrders, deleteOrder } from '../services/orderService';
import { getSettings } from '../services/settingsService';
import { PHYSICAL_CONDITIONS, SERVICE_TYPES } from '../constants';

// Componente Interno para Input Monetário
interface MoneyInputProps {
  value: number;
  onChange: (value: number) => void;
  label: string;
}

const MoneyInput: React.FC<MoneyInputProps> = ({ value, onChange, label }) => {
  // Formata o valor numérico para exibição (ex: 12.50 -> R$ 12,50)
  const formatDisplay = (val: number) => {
    return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Remove tudo que não é dígito
    const rawValue = e.target.value.replace(/\D/g, '');
    
    // Converte para número e divide por 100 para considerar os centavos
    const numberValue = Number(rawValue) / 100;
    
    onChange(numberValue);
  };

  return (
    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
      <label className="block text-sm font-medium text-slate-600 mb-1">{label}</label>
      <input
        type="text"
        className="w-full bg-white border border-slate-300 rounded-md px-3 py-2 text-slate-900 font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
        value={formatDisplay(value)}
        onChange={handleChange}
      />
    </div>
  );
};

const OrderForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  
  // --- State Management ---
  const [customer, setCustomer] = useState({ name: '', phone: '', cpf: '', email: '' });
  const [device, setDevice] = useState({ 
    brand: '', model: '', color: '', imei: '', password: '', defectsReported: '', physicalCondition: [] as string[]
  });
  const [diagnosis, setDiagnosis] = useState('');
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [partsUsed, setPartsUsed] = useState<string[]>([]);
  const [currentPart, setCurrentPart] = useState('');
  
  const [partsCost, setPartsCost] = useState<number>(0);
  const [laborCost, setLaborCost] = useState<number>(0);
  const [status, setStatus] = useState<OrderStatus>(OrderStatus.RECEIVED);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | ''>('');
  const [installments, setInstallments] = useState<number>(1);
  const [warrantyDays, setWarrantyDays] = useState<number>(90);
  const [observations, setObservations] = useState('');
  const [createdAt, setCreatedAt] = useState<string>('');
  const [finishedAt, setFinishedAt] = useState<string | undefined>(undefined);
  const [orderId, setOrderId] = useState<string>('');

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      if (id) {
        // Edit Mode
        const orders = await getOrders();
        const order = orders.find(o => String(o.id) === String(id));
        if (order) {
          setOrderId(order.id);
          setCustomer(order.customer as any);
          setDevice({ ...order.device, password: order.device.password || '' });
          setDiagnosis(order.diagnosis);
          setServices(order.servicesPerformed);
          setPartsUsed(order.partsUsed);
          setPartsCost(order.partsCost);
          setLaborCost(order.laborCost);
          setStatus(order.status);
          setPaymentMethod(order.paymentMethod || '');
          setInstallments(order.installments || 1);
          setWarrantyDays(order.warrantyDays);
          setObservations(order.observations || '');
          setCreatedAt(order.createdAt);
          setFinishedAt(order.finishedAt);
        } else {
          alert('OS não encontrada!');
          navigate('/orders');
        }
      } else {
        // New Mode
        const newId = await generateOrderId();
        setOrderId(newId);
        setCreatedAt(new Date().toISOString());
        const settings = await getSettings();
        setWarrantyDays(settings.defaultWarrantyDays);
      }
    };
    loadData();
  }, [id, navigate]);

  // Derived Values
  const totalValue = partsCost + laborCost;

  // Handlers
  const handleServiceAdd = () => {
    setServices([...services, { id: Date.now().toString(), description: '', price: 0 }]);
  };

  const handleServiceUpdate = (index: number, field: keyof ServiceItem, value: any) => {
    const newServices = [...services];
    newServices[index] = { ...newServices[index], [field]: value };
    setServices(newServices);
  };

  const handleServiceRemove = (index: number) => {
    const newServices = services.filter((_, i) => i !== index);
    setServices(newServices);
  };

  const handlePartAdd = () => {
    if (currentPart.trim()) {
      setPartsUsed([...partsUsed, currentPart.trim()]);
      setCurrentPart('');
    }
  };

  const handleConditionToggle = (condition: string) => {
    const current = device.physicalCondition;
    if (current.includes(condition)) {
      setDevice({ ...device, physicalCondition: current.filter(c => c !== condition) });
    } else {
      setDevice({ ...device, physicalCondition: [...current, condition] });
    }
  };

  const handleDelete = async () => {
    if (!orderId) return;
    if (window.confirm(`Tem certeza que deseja excluir a OS ${orderId} permanentemente?`)) {
      await deleteOrder(orderId);
      // Pequeno delay para garantir que o storage atualizou antes de navegar
      setTimeout(() => navigate('/orders'), 50);
    }
  };

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer.name || !customer.phone || !device.model) {
      alert('Por favor, preencha os campos obrigatórios (Nome, Telefone, Modelo).');
      return;
    }

    setLoading(true);
    try {
      const order: ServiceOrder = {
        id: orderId,
        customer: { ...customer, id: id ? (customer as any).id : Date.now().toString() },
        device,
        diagnosis,
        servicesPerformed: services,
        partsUsed,
        partsCost,
        laborCost,
        totalValue,
        status,
        paymentMethod: paymentMethod as PaymentMethod,
        installments: paymentMethod === PaymentMethod.INSTALLMENTS ? installments : undefined,
        warrantyDays,
        observations,
        createdAt,
        finishedAt: (status === OrderStatus.FINISHED || status === OrderStatus.DELIVERED) 
                    && (!finishedAt) ? new Date().toISOString() : finishedAt,
      };

      await saveOrder(order);
      navigate('/orders');
    } catch (error) {
      console.error('Error saving order:', error);
      alert('Erro ao salvar a ordem de serviço. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-5xl mx-auto pb-10">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200 pb-4 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            {isEditing ? `Editar OS: ${orderId}` : 'Nova Ordem de Serviço'}
          </h2>
          <p className="text-slate-500 text-sm">Preencha os dados abaixo para registrar o serviço.</p>
        </div>
        <div className="flex flex-wrap gap-3 w-full sm:w-auto">
          {isEditing && (
             <button type="button" onClick={handleDelete} className="flex-1 sm:flex-none justify-center px-4 py-2 text-red-600 bg-white border border-red-200 rounded-lg hover:bg-red-50 flex items-center gap-2">
                <Trash size={18} /> Excluir
             </button>
          )}
          <button type="button" onClick={() => navigate('/orders')} className="flex-1 sm:flex-none justify-center px-4 py-2 text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 flex items-center gap-2">
            <X size={18} /> Cancelar
          </button>
          <button type="submit" disabled={loading} className={`flex-1 sm:flex-none justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 shadow-sm ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}>
            <Save size={18} /> {loading ? 'Salvando...' : 'Salvar OS'}
          </button>
        </div>
      </div>

      {/* 1. Customer Info */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="flex items-center text-lg font-semibold text-slate-800 mb-4 border-b pb-2">
          <User className="mr-2 text-blue-500" size={20} /> Dados do Cliente
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nome Completo *</label>
            <input required type="text" className="w-full border border-slate-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              value={customer.name} onChange={e => setCustomer({...customer, name: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Telefone / WhatsApp *</label>
            <input required type="text" className="w-full border border-slate-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              value={customer.phone} onChange={e => setCustomer({...customer, phone: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">CPF</label>
            <input type="text" className="w-full border border-slate-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              value={customer.cpf} onChange={e => setCustomer({...customer, cpf: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">E-mail</label>
            <input type="email" className="w-full border border-slate-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
              value={customer.email} onChange={e => setCustomer({...customer, email: e.target.value})} />
          </div>
        </div>
      </section>

      {/* 2. Device Info */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="flex items-center text-lg font-semibold text-slate-800 mb-4 border-b pb-2">
          <Smartphone className="mr-2 text-blue-500" size={20} /> Aparelho e Estado
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Marca</label>
            <input type="text" className="w-full border border-slate-300 rounded-md px-3 py-2" placeholder="ex: Apple, Samsung"
              value={device.brand} onChange={e => setDevice({...device, brand: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Modelo *</label>
            <input required type="text" className="w-full border border-slate-300 rounded-md px-3 py-2" placeholder="ex: iPhone 13"
              value={device.model} onChange={e => setDevice({...device, model: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Cor</label>
            <input type="text" className="w-full border border-slate-300 rounded-md px-3 py-2"
              value={device.color} onChange={e => setDevice({...device, color: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">IMEI / Serial</label>
            <input type="text" className="w-full border border-slate-300 rounded-md px-3 py-2"
              value={device.imei} onChange={e => setDevice({...device, imei: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Senha do Aparelho</label>
            <input type="text" className="w-full border border-slate-300 rounded-md px-3 py-2" placeholder="Opcional"
              value={device.password} onChange={e => setDevice({...device, password: e.target.value})} />
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-700 mb-2">Checklist - Estado Físico</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {PHYSICAL_CONDITIONS.map(cond => (
              <label key={cond} className="flex items-center space-x-2 bg-slate-50 p-2 rounded cursor-pointer hover:bg-slate-100">
                <input 
                  type="checkbox" 
                  checked={device.physicalCondition.includes(cond)}
                  onChange={() => handleConditionToggle(cond)}
                  className="rounded text-blue-600 focus:ring-blue-500" 
                />
                <span className="text-sm text-slate-700">{cond}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Defeito Relatado *</label>
          <textarea required rows={3} className="w-full border border-slate-300 rounded-md px-3 py-2"
            value={device.defectsReported} onChange={e => setDevice({...device, defectsReported: e.target.value})} />
        </div>
      </section>

      {/* 3. Technical Diagnosis & Services */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="flex items-center text-lg font-semibold text-slate-800 mb-4 border-b pb-2">
          <Wrench className="mr-2 text-blue-500" size={20} /> Diagnóstico e Serviços
        </h3>
        
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-700 mb-1">Diagnóstico Técnico</label>
          <textarea rows={2} className="w-full border border-slate-300 rounded-md px-3 py-2 bg-slate-50"
            placeholder="Preenchido pelo técnico..."
            value={diagnosis} onChange={e => setDiagnosis(e.target.value)} />
        </div>

        <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-slate-700">Serviços a Realizar</label>
                <button type="button" onClick={handleServiceAdd} className="text-sm text-blue-600 hover:text-blue-800 flex items-center">
                    <Plus size={16} className="mr-1" /> Adicionar Serviço
                </button>
            </div>
            
            <div className="space-y-2">
                {services.map((service, index) => (
                    <div key={service.id} className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-start bg-slate-50 p-3 rounded-lg sm:bg-transparent sm:p-0 border sm:border-none border-slate-200">
                        <input 
                            list="service-types"
                            className="flex-1 border border-slate-300 rounded-md px-3 py-2 text-sm"
                            placeholder="Descrição do serviço"
                            value={service.description}
                            onChange={(e) => handleServiceUpdate(index, 'description', e.target.value)}
                        />
                        <div className="flex gap-2">
                             <input 
                                type="number"
                                className="flex-1 sm:w-32 border border-slate-300 rounded-md px-3 py-2 text-sm"
                                placeholder="Preço"
                                value={service.price}
                                onChange={(e) => handleServiceUpdate(index, 'price', parseFloat(e.target.value) || 0)}
                            />
                            <button type="button" onClick={() => handleServiceRemove(index)} className="p-2 text-red-500 hover:bg-red-50 rounded border border-slate-200 sm:border-none bg-white sm:bg-transparent">
                                <Trash size={18} />
                            </button>
                        </div>
                    </div>
                ))}
                {services.length === 0 && <p className="text-sm text-slate-400 italic">Nenhum serviço adicionado.</p>}
            </div>
            <datalist id="service-types">
                {SERVICE_TYPES.map(type => <option key={type} value={type} />)}
            </datalist>
        </div>

        <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Peças Utilizadas</label>
            <div className="flex gap-2 mb-2">
                <input 
                    type="text" 
                    className="flex-1 border border-slate-300 rounded-md px-3 py-2 text-sm" 
                    placeholder="Digite o nome da peça..."
                    value={currentPart}
                    onChange={(e) => setCurrentPart(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handlePartAdd())}
                />
                <button type="button" onClick={handlePartAdd} className="px-3 py-2 bg-slate-200 text-slate-700 rounded text-sm hover:bg-slate-300">
                    Add
                </button>
            </div>
            <div className="flex flex-wrap gap-2">
                {partsUsed.map((part, i) => (
                    <span key={i} className="inline-flex items-center px-2 py-1 bg-slate-100 border border-slate-200 rounded text-sm text-slate-700">
                        {part}
                        <button type="button" onClick={() => setPartsUsed(partsUsed.filter((_, idx) => idx !== i))} className="ml-2 text-slate-400 hover:text-red-500">
                            <X size={14} />
                        </button>
                    </span>
                ))}
            </div>
        </div>
      </section>

      {/* 4. Financial & Status */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="flex items-center text-lg font-semibold text-slate-800 mb-4 border-b pb-2">
          <CreditCard className="mr-2 text-blue-500" size={20} /> Valores e Status
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <MoneyInput label="Custo de Peças" value={partsCost} onChange={setPartsCost} />
            <MoneyInput label="Mão de Obra" value={laborCost} onChange={setLaborCost} />
            
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                <label className="block text-sm font-bold text-blue-800 mb-1">Valor Total</label>
                <div className="text-2xl font-bold text-blue-900">
                    {totalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Status Atual</label>
                <select className="w-full border border-slate-300 rounded-md px-3 py-2"
                    value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)}>
                    {Object.values(OrderStatus).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Garantia (dias)</label>
                <input type="number" className="w-full border border-slate-300 rounded-md px-3 py-2"
                    value={warrantyDays} onChange={e => setWarrantyDays(parseInt(e.target.value) || 0)} />
            </div>
            <div>
                 <label className="block text-sm font-medium text-slate-700 mb-1">Forma de Pagamento</label>
                 <select className="w-full border border-slate-300 rounded-md px-3 py-2"
                    value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}>
                    <option value="">Selecione...</option>
                    {Object.values(PaymentMethod).map(p => <option key={p} value={p}>{p}</option>)}
                </select>
            </div>
            {paymentMethod === PaymentMethod.INSTALLMENTS && (
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Nº Parcelas</label>
                    <input type="number" max="12" min="1" className="w-full border border-slate-300 rounded-md px-3 py-2"
                    value={installments} onChange={e => setInstallments(parseInt(e.target.value) || 1)} />
                </div>
            )}
        </div>
        
        <div className="mt-4">
             <label className="block text-sm font-medium text-slate-700 mb-1">Observações Gerais</label>
             <textarea rows={3} className="w-full border border-slate-300 rounded-md px-3 py-2"
                value={observations} onChange={e => setObservations(e.target.value)} />
        </div>
      </section>

    </form>
  );
};

export default OrderForm;