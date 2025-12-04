import React from 'react';
import { RiskLevel } from '../types';

export const RiskBadge: React.FC<{ level: RiskLevel }> = ({ level }) => {
  const colors = {
    LOW: 'bg-green-500/20 text-green-400 border-green-500/50',
    MEDIUM: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/50',
    HIGH: 'bg-red-600/20 text-red-400 border-red-500/50',
    INSUFFICIENT: 'bg-gray-600/20 text-gray-400 border-gray-500/50'
  };

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${colors[level]} uppercase tracking-wider`}>
      {level} RISK
    </span>
  );
};