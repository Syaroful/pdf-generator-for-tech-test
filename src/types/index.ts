import { z } from 'zod';

// Helper to format Rupiah
export const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatRupiahDisplay = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount).replace('Rp', '').trim();
};

// Form Schema with Zod
export const formSchema = z.object({
  title: z.string()
    .min(5, 'Judul minimal 5 karakter')
    .max(100, 'Judul maksimal 100 karakter'),
  content: z.string()
    .min(10, 'Deskripsi minimal 10 karakter')
    .max(200, 'Deskripsi maksimal 200 karakter (4 baris)'),
  pageSize: z.enum(['A4', 'A5', 'Letter'] as const),
  amount: z.number()
    .min(1, 'Nominal harus lebih dari 0'),
});

export type FormSchema = z.infer<typeof formSchema>;
export type PageSize = 'A4' | 'A5' | 'Letter';

export interface HistoryItem {
  id: string;
  title: string;
  content: string;
  pageSize: PageSize;
  amount: number;
  date: string;
}
