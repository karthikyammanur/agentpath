import React from 'react';

interface MetricCardProps {
  value: string | number;
  label: string;
  className?: string;
}

export function MetricCard({ value, label, className = '' }: MetricCardProps) {
  return (
    <div className={`bg-white border border-[#eaeaea] rounded-lg p-6 ${className}`}>
      <div className="text-[48px] font-semibold tracking-tight mb-1">{value}</div>
      <div className="text-sm text-[#666]">{label}</div>
    </div>
  );
}
