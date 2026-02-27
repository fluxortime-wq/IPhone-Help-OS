import React, { useState, useEffect } from 'react';
import { Save, Store, FileText } from 'lucide-react';
import { getSettings, saveSettings } from '../services/settingsService';
import { ShopSettings } from '../types';

const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<ShopSettings | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      const data = await getSettings();
      setSettings(data);
    };
    loadSettings();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (settings) {
      await saveSettings(settings);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }
  };

  if (!settings) return <div>Carregando...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-900">Configurações da Loja</h2>
      </div>

      {showSuccess && (
        <div className="bg-green-100 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center">
          <Save size={18} className="mr-2" /> Configurações salvas com sucesso!
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Identificação da Loja */}
        <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="flex items-center text-lg font-semibold text-slate-800 mb-4 border-b pb-2">
            <Store className="mr-2 text-blue-500" size={20} /> Identificação
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Nome da Loja</label>
              <input required type="text" className="w-full border border-slate-300 rounded-md px-3 py-2"
                value={settings.shopName} onChange={e => setSettings({...settings, shopName: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">CNPJ</label>
              <input type="text" className="w-full border border-slate-300 rounded-md px-3 py-2"
                value={settings.cnpj} onChange={e => setSettings({...settings, cnpj: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Telefone / WhatsApp</label>
              <input type="text" className="w-full border border-slate-300 rounded-md px-3 py-2"
                value={settings.phone} onChange={e => setSettings({...settings, phone: e.target.value})} />
            </div>
             <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">E-mail de Contato</label>
              <input type="email" className="w-full border border-slate-300 rounded-md px-3 py-2"
                value={settings.email} onChange={e => setSettings({...settings, email: e.target.value})} />
            </div>
             <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Dias de Garantia Padrão</label>
              <input type="number" className="w-full border border-slate-300 rounded-md px-3 py-2"
                value={settings.defaultWarrantyDays} onChange={e => setSettings({...settings, defaultWarrantyDays: parseInt(e.target.value) || 0})} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Endereço Completo</label>
              <input type="text" className="w-full border border-slate-300 rounded-md px-3 py-2"
                value={settings.address} onChange={e => setSettings({...settings, address: e.target.value})} />
            </div>
          </div>
        </section>

        {/* Termos e Impressão */}
        <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="flex items-center text-lg font-semibold text-slate-800 mb-4 border-b pb-2">
            <FileText className="mr-2 text-blue-500" size={20} /> Termos para Impressão
          </h3>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Texto de Garantia (aparece no rodapé da OS)</label>
            <textarea rows={4} className="w-full border border-slate-300 rounded-md px-3 py-2"
              value={settings.customTerms} onChange={e => setSettings({...settings, customTerms: e.target.value})} />
          </div>
        </section>

        <div className="flex justify-end">
           <button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 shadow-sm font-medium">
            <Save size={20} /> Salvar Alterações
          </button>
        </div>
      </form>
    </div>
  );
};

export default SettingsPage;