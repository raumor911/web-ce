import React from 'react';
import { SemanticSelectors } from '../../semantic/selectors';
import { PriceBookEntry } from '../../types/semantic';

interface OfferPriceProps {
  price?: PriceBookEntry;
  className?: string;
}

export const OfferPrice: React.FC<OfferPriceProps> = ({ price, className = "" }) => {
  if (!price) {
    return (
      <div className={`text-slate-400 italic text-sm ${className}`}>
        Precio bajo cotización
      </div>
    );
  }

  const formatCurrency = (n: number) => 
    new Intl.NumberFormat('es-MX', { 
      style: 'currency', 
      currency: price.currency, 
      minimumFractionDigits: 2 
    }).format(n);

  const isMonthly = price.unit === 'month';
  const billingNote = isMonthly ? SemanticSelectors.getRentalBillingNote() : undefined;

  return (
    <div className={`${isMonthly ? 'text-center' : ''} ${className}`}>
      <div className={`flex flex-wrap items-baseline gap-1 ${isMonthly ? 'justify-center' : ''}`}>
        <span className="text-3xl font-bold text-brand-petroleum tracking-tight">
          {formatCurrency(price.amount)}
        </span>
        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
          {price.currency}{isMonthly && ' / mes'}
        </span>
      </div>
      <div className="text-[10px] text-slate-400 font-sans mt-0.5 uppercase tracking-widest leading-none">
        {isMonthly ? 'Más IVA · Sin logística' : 'Precio Base · Sin IVA ni logística'}
      </div>
      {billingNote && (
        <p className="mt-3 text-[11px] leading-relaxed text-brand-graphite font-sans">{billingNote}</p>
      )}
    </div>
  );
};
