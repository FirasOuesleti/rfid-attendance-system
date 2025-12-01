// backend/components/StatsCards.tsx
'use client';

import React from 'react';

export interface StatItem {
  label: string;
  value: number | string;
}

interface StatsCardsProps {
  items: StatItem[];
}

export const StatsCards: React.FC<StatsCardsProps> = ({ items }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {items.map((item) => (
        <div key={item.label} className="bg-white rounded shadow p-4">
          <h2 className="text-sm text-gray-500">{item.label}</h2>
          <p className="text-2xl font-bold">{item.value}</p>
        </div>
      ))}
    </div>
  );
};
