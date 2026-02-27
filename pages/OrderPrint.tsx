import React, { useEffect, useState } from 'react';
import { ServiceOrder } from '../types';
import { getSettings } from '../services/settingsService';
import { ShopSettings } from '../types';
import { Download, Printer, ArrowLeft } from 'lucide-react';
import QRCode from 'react-qr-code';

interface Props {
  order: ServiceOrder;
  onBack: () => void;
}

const OrderPrint: React.FC<Props> = ({ order, onBack }) => {
  const [settings, setSettings] = useState<ShopSettings | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      const data = await getSettings();
      setSettings(data);
    };
    loadSettings();
  }, []);

  const handleDownloadPDF = () => {
    const element = document.getElementById('printable-area');
    if (!element) return;
    
    setIsGenerating(true);
    const opt = {
      margin: 5,
      filename: `OS-${order.id}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    // @ts-ignore
    if (window.html2pdf) {
      // @ts-ignore
      window.html2pdf().set(opt).from(element).save().then(() => setIsGenerating(false));
    } else {
      window.print();
      setIsGenerating(false);
    }
  };

  if (!settings) return <div>Carregando...</div>;

  // URL simulada para rastreamento (substituir por URL real no futuro)
  const trackingUrl = `https://iphonehelp.app/track/${order.id}`;

  return (
    <div className="bg-white min-h-screen text-black p-8 max-w-[210mm] mx-auto">
      {/* Navigation for non-print */}
      <div className="no-print mb-8 flex flex-col sm:flex-row justify-between items-center bg-slate-100 p-4 rounded-lg gap-4">
        <span className="text-slate-600 font-medium">Visualização da Guia do Cliente</span>
        <div className="flex gap-2">
             <button 
                onClick={handleDownloadPDF} 
                disabled={isGenerating}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 disabled:opacity-50"
             >
                <Download size={18} /> {isGenerating ? 'Gerando...' : 'Baixar PDF'}
             </button>
             <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-slate-700 text-white rounded font-medium hover:bg-slate-800">
                <Printer size={18} /> Imprimir
             </button>
             <button onClick={onBack} className="flex items-center gap-2 px-4 py-2 border border-slate-300 bg-white text-slate-700 rounded font-medium hover:bg-slate-50">
                <ArrowLeft size={18} /> Voltar
             </button>
        </div>
      </div>

      {/* Printable Area */}
      <div className="border border-black p-8 bg-white" id="printable-area">
        {/* Header */}
        <div className="flex justify-between items-start border-b-2 border-black pb-4 mb-6">
            <div className="flex items-center gap-4">
                {/* Simple Logo / Letter */}
                <div className="w-16 h-16 bg-black text-white flex items-center justify-center font-bold text-2xl rounded">
                    {settings.shopName.charAt(0)}
                </div>
                <div>
                    <h1 className="text-2xl font-bold uppercase tracking-wide">{settings.shopName}</h1>
                    <p className="text-sm font-medium">Comprovante de Serviço / Garantia</p>
                    <p className="text-xs mt-1">CNPJ: {settings.cnpj}</p>
                    <p className="text-xs">{settings.address}</p>
                    <p className="text-xs">Tel/Zap: {settings.phone} | {settings.email}</p>
                </div>
            </div>
            <div className="text-right flex flex-col items-end">
                <div className="mb-2">
                  <QRCode value={trackingUrl} size={64} level="L" />
                </div>
                <h2 className="text-xl font-bold">ORDEM DE SERVIÇO</h2>
                <p className="text-2xl font-mono mt-1">{order.id}</p>
                <p className="text-sm mt-1">Entrada: {new Date(order.createdAt).toLocaleDateString()}</p>
                {order.finishedAt && (
                  <p className="text-sm">Saída: {new Date(order.finishedAt).toLocaleDateString()}</p>
                )}
            </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-8 mb-6">
            <div>
                <h3 className="font-bold border-b border-black mb-2 uppercase text-sm">Dados do Cliente</h3>
                <p><span className="font-semibold text-sm">Nome:</span> {order.customer.name}</p>
                <p><span className="font-semibold text-sm">Tel:</span> {order.customer.phone}</p>
                <p><span className="font-semibold text-sm">CPF:</span> {order.customer.cpf || '-'}</p>
            </div>
            <div>
                <h3 className="font-bold border-b border-black mb-2 uppercase text-sm">Dados do Aparelho</h3>
                <p><span className="font-semibold text-sm">Modelo:</span> {order.device.brand} {order.device.model}</p>
                <p><span className="font-semibold text-sm">IMEI:</span> {order.device.imei}</p>
                <p><span className="font-semibold text-sm">Cor:</span> {order.device.color}</p>
            </div>
        </div>

        {/* Conditions & Defect */}
        <div className="mb-6 border p-4 bg-gray-50">
             <p className="text-sm"><span className="font-bold">Estado Físico Recebido:</span> {order.device.physicalCondition.join(', ') || 'Sem avarias relatadas'}</p>
             <p className="text-sm mt-2"><span className="font-bold">Defeito Relatado:</span> {order.device.defectsReported}</p>
             {order.diagnosis && (
                <p className="text-sm mt-2"><span className="font-bold">Diagnóstico Técnico:</span> {order.diagnosis}</p>
             )}
        </div>

        {/* Services Table */}
        <div className="mb-6">
            <h3 className="font-bold border-b border-black mb-2 uppercase text-sm">Serviços Executados</h3>
            
            <table className="w-full text-sm border-collapse border border-black mt-2">
                <thead>
                    <tr className="bg-gray-200">
                        <th className="border border-black px-2 py-2 text-left">Descrição</th>
                        <th className="border border-black px-2 py-2 w-32 text-right">Valor</th>
                    </tr>
                </thead>
                <tbody>
                    {order.servicesPerformed.map(service => (
                        <tr key={service.id}>
                            <td className="border border-black px-2 py-2">{service.description}</td>
                            <td className="border border-black px-2 py-2 text-right">R$ {service.price.toFixed(2)}</td>
                        </tr>
                    ))}
                     {order.servicesPerformed.length === 0 && (
                        <tr>
                            <td className="border border-black px-2 py-8 text-center" colSpan={2}>
                                {order.totalValue > 0 ? 'Serviços de Manutenção e Reparo' : 'Orçamento em Análise'}
                            </td>
                        </tr>
                    )}
                </tbody>
                <tfoot>
                    <tr className="font-bold">
                        <td className="border border-black px-2 py-2 text-right">TOTAL SERVIÇOS</td>
                        <td className="border border-black px-2 py-2 text-right">R$ {order.laborCost.toFixed(2)}</td>
                    </tr>
                </tfoot>
            </table>
            <p className="text-[10px] text-gray-400 mt-1">* Valores referentes apenas à mão de obra e serviços.</p>
        </div>

        {/* Terms & Signatures */}
        <div className="mt-8 text-xs text-justify border-t border-black pt-4">
            <p className="mb-2 font-bold">TERMOS DE GARANTIA E SERVIÇO:</p>
            <p className="mb-2 whitespace-pre-wrap">{settings.customTerms}</p>
            <p className="mb-2">Garantia Válida por: <strong>{order.warrantyDays} dias</strong> a partir da data de saída.</p>
        </div>

        <div className="mt-16 grid grid-cols-2 gap-16">
            <div className="text-center">
                <div className="border-t border-black pt-2">Assinatura do Técnico</div>
            </div>
            <div className="text-center">
                <div className="border-t border-black pt-2">Assinatura do Cliente</div>
                <div className="text-xs mt-1 text-gray-500">Declaro estar de acordo com os serviços e valores.</div>
            </div>
        </div>

        <div className="text-center text-[10px] mt-12 text-gray-400">
            Impresso em {new Date().toLocaleString()} - Acompanhe online via QR Code.
        </div>
      </div>
    </div>
  );
};

export default OrderPrint;