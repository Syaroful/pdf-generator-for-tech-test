// hooks/usePdfGenerator.ts
import { useCallback, useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { FormSchema } from '../types';
import { useCurrency } from './useCurrency';

export const usePdfGenerator = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const { formatRupiah } = useCurrency();

  const generatePdf = useCallback(async (data: FormSchema): Promise<{ success: boolean; message: string }> => {
    setIsGenerating(true);

    return new Promise((resolve) => {
      setTimeout(() => {
        try {
          const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: data.pageSize.toLowerCase() as 'a4' | 'a5' | 'letter',
          });

          doc.setFontSize(18);
          doc.text('Laporan Hasil Generate', 15, 20);
          
          doc.setFontSize(12);
          doc.text(`Dibuat pada tanggal: ${new Date().toLocaleDateString('id-ID')}`, 15, 30);

          autoTable(doc, {
            startY: 40,
            head: [['Parameter', 'Value']],
            body: [
              ['Judul Laporan', data.title],
              ['Page Size', data.pageSize],
              ['Nominal', formatRupiah(data.amount)],
              ['Deskripsi', data.content],
            ],
            theme: 'grid',
            headStyles: { fillColor: [41, 128, 185] },
          });

          const pageCount = doc.getNumberOfPages();
          doc.setFontSize(10);
          for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.text(
              `Page ${i} of ${pageCount}`,
              15,
              doc.internal.pageSize.height - 10
            );
          }

          const fileName = `${data.title.replace(/\s+/g, '_')}_${Date.now()}.pdf`;
          doc.save(fileName);

          resolve({
            success: true,
            message: 'PDF berhasil di-generate!',
          });
        } catch (error) {
          resolve({
            success: false,
            message: `Gagal membuat PDF: ${error}`,
          });
        } finally {
          setIsGenerating(false);
        }
      }, 1500);
    });
  }, [formatRupiah]);

  return { generatePdf, isGenerating };
};
