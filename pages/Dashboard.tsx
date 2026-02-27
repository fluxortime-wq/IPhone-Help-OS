import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { TrendingUp, Smartphone, CheckCircle, Clock, DollarSign, Calendar, Wrench, RefreshCw } from 'lucide-react';
import { getDashboardStats, getOrders } from '../services/orderService';
import { DashboardStats, OrderStatus, ServiceOrder } from '../types';
import StatusBadge from '../components/StatusBadge';
import { useNavigate } from 'react-router-dom';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#64748b'];

const StatCard = ({ title, value, subtext, icon: Icon, color }: any) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-start justify-between hover:shadow-md transition-shadow">
    <div>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <h3 className="text-2xl font-bold text-slate-900 mt-2">{value}</h3>
      <p className="text-xs text-slate-400 mt-1">{subtext}</p>
    </div>
    <div className={`p-3 rounded-lg ${color}`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
  </div>
);

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [paymentData, setPaymentData] = useState<any[]>([]);
  const [servicesData, setServicesData] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<ServiceOrder[]>([]);
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getDashboardStats();
      setStats(data);

      const orders = await getOrders();
      
      // Recent Orders (Top 5)
      const sorted = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setRecentOrders(sorted.slice(0, 5));

      // Chart: Orders by Status
      const statusCounts = orders.reduce((acc, order) => {
        acc[order.status] = (acc[order.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const statusChart = Object.values(OrderStatus).map(status => ({
        name: status,
        count: statusCounts[status] || 0
      }));
      setChartData(statusChart);

      // Chart: Payment Methods
      const paymentCounts = orders.reduce((acc, order) => {
        if (order.paymentMethod) {
          acc[order.paymentMethod] = (acc[order.paymentMethod] || 0) + 1;
        } else {
          acc['Pendente'] = (acc['Pendente'] || 0) + 1;
        }
        return acc;
      }, {} as Record<string, number>);

      const payChart = Object.keys(paymentCounts).map(method => ({
        name: method,
        value: paymentCounts[method]
      }));
      setPaymentData(payChart);

      // Chart: Services Most Performed
      const serviceCounts = orders.reduce((acc, order) => {
        if (order.servicesPerformed) {
          order.servicesPerformed.forEach(service => {
            // Normalize service name to avoid duplicates with slightly different casing
            const name = service.description.trim();
            if (name) {
               acc[name] = (acc[name] || 0) + 1;
            }
          });
        }
        return acc;
      }, {} as Record<string, number>);

      const servicesChart = Object.entries(serviceCounts)
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5); // Top 5
      
      setServicesData(servicesChart);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (!stats && loading) return <div className="p-8 text-center text-slate-500">Carregando dados...</div>;
  if (!stats) return <div className="p-8 text-center text-slate-500">Erro ao carregar dados. <button onClick={loadData} className="text-blue-500 underline">Tentar novamente</button></div>;

  const averageTicket = stats.completedThisMonth > 0 
    ? stats.revenue / stats.completedThisMonth 
    : 0;

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              Visão Geral
              <button 
                onClick={loadData} 
                className={`p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all ${loading ? 'animate-spin' : ''}`}
                title="Atualizar dados"
                disabled={loading}
              >
                <RefreshCw size={18} />
              </button>
            </h2>
            <p className="text-sm text-slate-500 mt-1">Bem-vindo ao painel de controle da IPhone Help.</p>
        </div>
        <button 
            onClick={() => navigate('/new-order')}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm w-full sm:w-auto justify-center"
        >
            <Smartphone size={18} /> Nova OS
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Faturamento (Mês)" 
          value={`R$ ${stats.revenue.toLocaleString('pt-BR')}`} 
          subtext="Ordens finalizadas este mês"
          icon={TrendingUp}
          color="bg-emerald-500 shadow-emerald-200"
        />
        <StatCard 
          title="OS em Andamento" 
          value={stats.activeOrders} 
          subtext="Aguardando ação"
          icon={Clock}
          color="bg-blue-500 shadow-blue-200"
        />
         <StatCard 
          title="Ticket Médio" 
          value={`R$ ${averageTicket.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`} 
          subtext="Média por serviço finalizado"
          icon={DollarSign}
          color="bg-violet-500 shadow-violet-200"
        />
        <StatCard 
          title="Finalizados (Mês)" 
          value={stats.completedThisMonth} 
          subtext="Serviços concluídos"
          icon={CheckCircle}
          color="bg-indigo-500 shadow-indigo-200"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 lg:col-span-2 min-w-0">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">Status dos Pedidos</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                layout="vertical" 
                data={chartData} 
                margin={{ top: 0, right: 30, left: 20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} allowDecimals={false} />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fontSize: 12, fill: '#64748b'}} 
                  width={120} 
                />
                <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 min-w-0">
           <h3 className="text-lg font-semibold text-slate-800 mb-2">Formas de Pagamento</h3>
           <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={paymentData}
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                    >
                        {paymentData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
            </ResponsiveContainer>
           </div>
        </div>

        {/* Top Services Chart (New) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 lg:col-span-3 min-w-0">
          <div className="flex items-center gap-2 mb-6">
            <Wrench className="text-slate-400" size={20} />
            <h3 className="text-lg font-semibold text-slate-800">Serviços Mais Realizados</h3>
          </div>
          <div className="h-64 w-full">
             {servicesData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={servicesData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} allowDecimals={false} />
                    <Tooltip 
                        cursor={{fill: '#f8fafc'}}
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={48} />
                  </BarChart>
                </ResponsiveContainer>
             ) : (
                <div className="h-full flex items-center justify-center text-slate-400">
                    Sem dados suficientes de serviços.
                </div>
             )}
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <Calendar size={18} className="text-slate-400"/>
                Últimas Entradas
            </h3>
            <button onClick={() => navigate('/orders')} className="text-sm text-blue-600 hover:text-blue-800 font-medium">Ver tudo</button>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                    <tr>
                        <th className="px-6 py-3 font-medium">OS</th>
                        <th className="px-6 py-3 font-medium">Cliente</th>
                        <th className="px-6 py-3 font-medium">Modelo</th>
                        <th className="px-6 py-3 font-medium">Status</th>
                        <th className="px-6 py-3 font-medium text-right">Valor</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {recentOrders.map(order => (
                        <tr key={order.id} className="hover:bg-slate-50 cursor-pointer" onClick={() => navigate(`/edit-order/${order.id}`)}>
                            <td className="px-6 py-3 font-medium text-slate-900">{order.id}</td>
                            <td className="px-6 py-3 text-slate-600">{order.customer.name}</td>
                            <td className="px-6 py-3 text-slate-600">{order.device.model}</td>
                            <td className="px-6 py-3"><StatusBadge status={order.status} /></td>
                            <td className="px-6 py-3 text-right font-medium text-slate-900">
                                {order.totalValue > 0 ? `R$ ${order.totalValue.toLocaleString('pt-BR')}` : '-'}
                            </td>
                        </tr>
                    ))}
                     {recentOrders.length === 0 && (
                        <tr><td colSpan={5} className="p-6 text-center text-slate-400">Nenhum registro recente.</td></tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;