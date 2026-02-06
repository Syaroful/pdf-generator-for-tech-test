// hooks/useCurrency.ts
import { useCallback } from 'react';

export const useCurrency = () => {
  const formatRupiah = useCallback((value: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  }, []);

  const parseRupiah = useCallback((value: string): number => {
    return Number(value.replace(/[^0-9]/g, ''));
  }, []);

  const formatRupiahDisplay = useCallback((value: number): string => {
    if (value <= 0) return '';
    return formatRupiah(value).replace('Rp', '').trim();
  }, [formatRupiah]);

  return { formatRupiah, parseRupiah, formatRupiahDisplay };
};
