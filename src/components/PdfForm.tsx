import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { formSchema, type FormSchema } from '../types';
import { useCurrency } from '../hooks/useCurrency';
import { useHistory } from '../hooks/useHistory';
import { usePdfGenerator } from '../hooks/usePdfGenerator';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Textarea } from './ui/Textarea';
import { Button } from './ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { FileText, Download, History, RefreshCw } from 'lucide-react';

export default function PdfForm() {
  const [successMessage, setSuccessMessage] = useState('');
  
  const { formatRupiah, formatRupiahDisplay } = useCurrency();
  const { history, addHistory } = useHistory();
  const { generatePdf, isGenerating } = usePdfGenerator();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isValid },
  } = useForm<FormSchema>({
    resolver: zodResolver(formSchema),
    mode: 'onChange',
    defaultValues: {
      title: '',
      content: '',
      pageSize: 'A4',
      amount: 0,
    },
  });

  const watchedValues = watch();
  const amountValue = watch('amount');

  // Handle amount input
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    const numberValue = value ? parseInt(value, 10) : 0;
    setValue('amount', numberValue, { shouldValidate: true });
  };

  // Handle select change
  const handleSelectChange = (name: 'pageSize', value: string) => {
    setValue(name, value as FormSchema['pageSize'], { shouldValidate: true });
  };

  // Handle form submit
  const onSubmit = async (data: FormSchema) => {
    setSuccessMessage('');
    
    const result = await generatePdf(data);
    
    if (result.success) {
      const newItem = {
        id: crypto.randomUUID(),
        ...data,
        date: new Date().toISOString(),
      };
      addHistory(newItem);
      setSuccessMessage(result.message);
    } else {
      alert(result.message);
    }
  };

  // Handle regenerate PDF from history
  const handleRegenerate = async (item: typeof history[0]) => {
    setSuccessMessage('');
    const result = await generatePdf(item);
    
    if (result.success) {
      setSuccessMessage(result.message);
    } else {
      alert(result.message);
    }
  };

  // Format date for display
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Count lines in content
  const contentLineCount = (watchedValues.content || '').split('\n').length;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 h-16 flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-slate-900 flex items-center justify-center">
            <FileText className="h-5 w-5 text-white" />
          </div>
          <h1 className="text-xl font-semibold text-slate-900">PDF Report Generator</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Success Message */}
        {successMessage && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2">
              <div className="h-5 w-5 rounded-full bg-green-500 flex items-center justify-center">
                <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <p className="text-sm text-green-700">{successMessage}</p>
            </div>
          </div>
        )}

        {/* Form Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="h-5 w-5" />
              Generate Laporan PDF
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Row 1: Page Size & Title */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Ukuran Halaman *" error={errors.pageSize?.message}>
                  <Select
                    {...register('pageSize')}
                    value={watchedValues.pageSize}
                    onChange={(e) => handleSelectChange('pageSize', e.target.value)}
                    error={!!errors.pageSize}
                    options={['A4', 'A5', 'Letter']}
                    placeholder="Pilih ukuran..."
                  />
                </FormField>

                <FormField label="Judul Laporan *" error={errors.title?.message}>
                  <Input
                    {...register('title')}
                    placeholder="Masukkan judul laporan..."
                    error={!!errors.title}
                    maxLength={100}
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    {watchedValues.title.length}/100 karakter
                  </p>
                </FormField>
              </div>

              {/* Row 2: Content */}
              <FormField label="Deskripsi / Isi Laporan *" error={errors.content?.message}>
                <Textarea
                  {...register('content')}
                  placeholder="Masukkan isi laporan..."
                  error={!!errors.content}
                  className="min-h-[100px]"
                />
                <p className="text-xs text-slate-500 mt-1">
                  {contentLineCount}/4 baris • {watchedValues.content.length}/200 karakter
                </p>
              </FormField>

              {/* Row 3: Amount */}
              <FormField label="Nominal (Rp) *" error={errors.amount?.message}>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium">Rp</span>
                  <input
                    type="text"
                    value={amountValue > 0 ? formatRupiahDisplay(amountValue) : ''}
                    onChange={handleAmountChange}
                    placeholder="0"
                    className={`w-full h-10 pl-10 pr-4 rounded-md border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 transition-colors ${
                      errors.amount ? 'border-red-500 focus:ring-red-500' : 'border-slate-200'
                    }`}
                  />
                </div>
              </FormField>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full md:w-auto mt-4"
                disabled={!isValid || isGenerating}
                loading={isGenerating}
              >
                Generate PDF
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* History Section - Always at Bottom */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Riwayat Generate
            </CardTitle>
          </CardHeader>
          <CardContent>
            {history.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <FileText className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                <p className="text-sm">Belum ada riwayat generate</p>
              </div>
            ) : (
              <HistoryTable
                history={history}
                formatRupiah={formatRupiah}
                formatDate={formatDate}
                onRegenerate={handleRegenerate}
                isRegenerating={isGenerating}
              />
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

// Form Field Component
interface FormFieldProps {
  label: string;
  error?: string;
  children: React.ReactNode;
}

function FormField({ label, error, children }: FormFieldProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

// History Table Component
interface HistoryTableProps {
  history: Array<{
    id: string;
    title: string;
    content: string;
    pageSize: string;
    amount: number;
    date: string;
  }>;
  formatRupiah: (amount: number) => string;
  formatDate: (date: string) => string;
  onRegenerate: (item: any) => void;
  isRegenerating: boolean;
}

function HistoryTable({ history, formatRupiah, formatDate, onRegenerate, isRegenerating }: HistoryTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-slate-50">
            <th className="text-left py-3 px-4 font-medium text-slate-600">No</th>
            <th className="text-left py-3 px-4 font-medium text-slate-600">Judul</th>
            <th className="text-left py-3 px-4 font-medium text-slate-600">Size</th>
            <th className="text-left py-3 px-4 font-medium text-slate-600">Nominal</th>
            <th className="text-left py-3 px-4 font-medium text-slate-600">Tanggal</th>
            <th className="text-left py-3 px-4 font-medium text-slate-600">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {history.map((item, index) => (
            <tr
              key={item.id}
              className="border-b last:border-0 hover:bg-slate-50 transition-colors"
            >
              <td className="py-3 px-4 text-slate-700">{index + 1}</td>
              <td className="py-3 px-4 text-slate-900 font-medium max-w-[200px] truncate">
                {item.title}
              </td>
              <td className="py-3 px-4">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                  {item.pageSize}
                </span>
              </td>
              <td className="py-3 px-4 text-slate-700">
                {formatRupiah(item.amount)}
              </td>
              <td className="py-3 px-4 text-slate-500">
                {formatDate(item.date)}
              </td>
              <td className="py-3 px-4">
                <button
                  onClick={() => onRegenerate(item)}
                  disabled={isRegenerating}
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded transition-colors disabled:opacity-50"
                >
                  <RefreshCw className="h-3 w-3" />
                  Export
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
