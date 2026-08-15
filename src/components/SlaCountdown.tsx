'use client';

import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface SlaCountdownProps {
  deadline: string; // ISO date
  isCompleted?: boolean;
}

export default function SlaCountdown({ deadline, isCompleted }: SlaCountdownProps) {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    isOverdue: boolean;
  }>({ days: 0, hours: 0, minutes: 0, isOverdue: false });

  useEffect(() => {
    const calculateTime = () => {
      const target = new Date(deadline).getTime();
      const now = new Date().getTime();
      const diff = target - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, isOverdue: true });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      setTimeLeft({ days, hours, minutes, isOverdue: false });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 60000); // check every minute
    return () => clearInterval(interval);
  }, [deadline]);

  if (isCompleted) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Entregue no Prazo
      </span>
    );
  }

  if (timeLeft.isOverdue) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-300">
        <AlertTriangle className="w-3.5 h-3.5" />
        SLA Excedido
      </span>
    );
  }

  // Warning when less than 2 days
  const isUrgent = timeLeft.days < 2;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
        isUrgent
          ? 'bg-amber-50 text-amber-800 border-amber-300 animate-pulse'
          : 'bg-blue-50 text-blue-850 border-blue-200'
      }`}
    >
      <Clock className="w-3.5 h-3.5" />
      <span>
        SLA: {timeLeft.days}d {timeLeft.hours}h restantes
      </span>
    </span>
  );
}
