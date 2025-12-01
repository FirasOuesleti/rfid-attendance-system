// backend/components/Layout.tsx
'use client';

import React from 'react';

interface LayoutProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ title, subtitle, children }) => {
  return (
    <div className="space-y-4">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          {subtitle && (
            <p className="text-sm text-gray-600">
              {subtitle}
            </p>
          )}
        </div>
        <div className="text-xs text-gray-500">
          Système d&apos;assiduité – ISET Béja
        </div>
      </header>

      <main>{children}</main>
    </div>
  );
};
