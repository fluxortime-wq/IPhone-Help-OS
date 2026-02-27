import React, { useEffect, useState } from 'react';
import { Search, Filter, Eye, Printer, Trash, Calendar, RefreshCw } from 'lucide-react';
import { getOrders, deleteOrder } from '../services/orderService';
import { ServiceOrder, OrderStatus } from '../types';
import StatusBadge from '../components/StatusBadge';
import { useNavigate } from 'react-router-dom';

interface Props {
  onPrint: (order: ServiceOrder) => void;
}

const OrderList: React.FC<Props> = ({ onPrint }) => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<ServiceOrder[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // 1. Debounce Logic
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500); // 500ms delay

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // 2. Load Data
  useEffect(() => {
    loadOrders();
  }, []);

  // 3. Filter Logic
  useEffect(() => {
    filterOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearchTerm, statusFilter, startDate, endDate, orders]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await getOrders();
      // Sort by Date Descending
      const sorted = [...data].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setOrders(sorted);
    } catch (error) {
      console.error("Error loading orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterOrders = () => {
    let result = orders;

    // Status Filter
    if (statusFilter !== 'all') {
      result = result.filter(o => o.status === statusFilter);
    }

    // Text Search
    if (debouncedSearchTerm) {
      const lower = debouncedSearchTerm.toLowerCase();
      result = result.filter(o => 
        o.customer.name.toLowerCase().includes(lower) ||
        o.device.model.toLowerCase().includes(lower) ||
        o.id.toLowerCase().includes(lower) ||
        o.customer.phone.includes(lower)
      );
    }

    // Date Range Filter
    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      result = result.filter(o => new Date(o.createdAt) >= start);
    }

    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      result = result.filter(o => new Date(o.createdAt) <= end);
    }

    setFilteredOrders(result);
  };

  const handleEdit = (order: ServiceOrder) => {
    navigate(`/edit-order/${order.id}`);
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Impede que o clique na linha abra a edição
    if (window.confirm('Tem certeza que deseja excluir esta OS? Esta ação não pode ser desfeita.')) {
      await deleteOrder(id);
      loadOrders(); // Recarrega a lista
    }
  };

  const handlePrintClick = (e: React.MouseEvent, order: ServiceOrder) => {
    e.stopPropagation();
    onPrint(order);
  };

  const handleEditClick = (e: React.MouseEvent, order: ServiceOrder) => {
    e.stopPropagation();
    handleEdit(order);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-slate-900">Ordens de Serviço</h2>
            <button 
                onClick={loadOrders} 
                className={`p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all ${loading ? 'animate-spin' : ''}`}
                title="Atualizar lista"
                disabled={loading}
            >
                <RefreshCw size={20} />
            </button>
        </div>
        
        {/* Filters Bar */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col lg:flex-row gap-4">
          
          {/* Search Input */}
          <div className="relative w-full lg:flex-grow">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              type="text"
              placeholder="Buscar por nome, modelo ou ID..."
              className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
            {/* Status Select */}
            <div className="relative w-full sm:w-48">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <select 
                className="pl-10 pr-8 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white w-full"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Todos os Status</option>
                {Object.values(OrderStatus).map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>

            {/* Date Range Inputs */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-none">
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 pointer-events-none">
                      <Calendar size={14} />
                  </div>
                  <input 
                      type="date" 
                      className="pl-9 pr-2 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-auto"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      title="Data Inicial"
                  />
              </div>
              <span className="text-slate-400 text-sm">até</span>
              <div className="relative flex-1 sm:flex-none">
                <input 
                    type="date" 
                    className="px-2 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-auto"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    title="Data Final"
                />
              </div>
            </div>

            {/* Clear Filters */}
            {(searchTerm || statusFilter !== 'all' || startDate || endDate) && (
                <button 
                  onClick={() => { setSearchTerm(''); setStatusFilter('all'); setStartDate(''); setEndDate(''); }}
                  className="text-sm text-red-500 hover:text-red-700 font-medium px-2 self-end sm:self-center"
                >
                  Limpar
                </button>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-semibold">OS ID</th>
                <th className="px-6 py-4 font-semibold">Cliente</th>
                <th className="px-6 py-4 font-semibold">Aparelho</th>
                <th className="px-6 py-4 font-semibold">Data Entrada</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Total</th>
                <th className="px-6 py-4 font-semibold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                    Nenhuma ordem de serviço encontrada com os filtros atuais.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => handleEdit(order)}>
                    <td className="px-6 py-4 font-medium text-slate-900">{order.id}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-800">{order.customer.name}</div>
                      <div className="text-xs text-slate-400">{order.customer.phone}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {order.device.brand} {order.device.model}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {order.totalValue > 0 ? `R$ ${order.totalValue.toLocaleString('pt-BR')}` : '-'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={(e) => handlePrintClick(e, order)}
                          className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
                          title="Imprimir/PDF"
                        >
                          <Printer size={16} />
                        </button>
                        <button 
                          onClick={(e) => handleEditClick(e, order)}
                          className="p-1.5 text-blue-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title="Ver Detalhes/Editar"
                        >
                          <Eye size={16} />
                        </button>
                        <button 
                          onClick={(e) => handleDelete(e, order.id)}
                          className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Excluir"
                        >
                          <Trash size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OrderList;