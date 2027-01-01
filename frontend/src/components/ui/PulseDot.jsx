import React from 'react';

export default function PulseDot({ color = 'text-electric-500', className = '' }) {
  return (
    <span className={`w-2 h-2 rounded-full bg-current animate-pulse-dot ${color} ${className}`} />
  );
}
