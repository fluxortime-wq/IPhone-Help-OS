import React from 'react';
import { OrderStatus } from '../types';

const STATUS_COLORS: Record<OrderStatus, string> = {
  [OrderStatus.RECEIVED]: 'bg-gray-100 text-gray-800 border-gray-200',
  [OrderStatus.ANALYZING]: 'bg-blue-100 text-blue-800 border-blue-200',
  [OrderStatus.WAITING_PARTS]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  [OrderStatus.IN_MAINTENANCE]: 'bg-purple-100 text-purple-800 border-purple-200',
  [OrderStatus.FINISHED]: 'bg-green-100 text-green-800 border-green-200',
  [OrderStatus.DELIVERED]: 'bg-slate-800 text-slate-100 border-slate-600',
};

interface Props {
  status: OrderStatus;
}

const StatusBadge: React.FC<Props> = ({ status }) => {
  const colorClass = STATUS_COLORS[status] || 'bg-gray-100 text-gray-800';
  
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${colorClass}`}>
      {status}
    </span>
  );
};

export default StatusBadge;