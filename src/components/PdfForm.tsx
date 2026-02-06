import React, { useState, useCallback } from 'react';
import { FormSchema, PageSize } from '../types';
import { useCurrency } from '../hooks/useCurrency';
import { useHistory } from '../hooks/useHistory';
import { usePdfGenerator } from '../hooks/usePdfGenerator';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Textarea } from './ui/Textarea';
import { Button } from './ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card';
import { FileText, Download, History } from 'lucide-react';

type FormErrors = Partial<Record<keyof FormSchema, string>>;
type TouchedFields = Partial<Record<keyof FormSchema, boolean>>;

export default function PdfForm() {
  const [formData, setFormData] = useState<FormSchema>({
    title: '',
    content: '',
    pageSize: 'A4',
    amount: 0,
  });
  
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<TouchedFields>({});
  const [successMessage, setSuccessMessage] = useState('');
  
  const { formatRupiah, formatRupiahDisplay } = useCurrency();
  const { history, addHistory } = useHistory();
  const { generatePdf, isGenerating } = usePdfGenerator();

  const validateField = useCallback((name: keyof FormSchema, value: string | number): string | undefined => {
    switch (name) {
      case 'title':
        if (!value || (typeof value === 'string' && value.length < 5)) {
          return 'Judul minimal 5 karakter';
        }
        if (typeof value === 'string' && value.length > 100) {
          return 'Judul maksimal 100 karakter';
        }
        return undefined;
      case 'content':
        if (!value || (typeof value === 'string' && value.length < 10)) {
          return 'Deskripsi minimal 10 karakter';
        }
        return undefined;
      case 'pageSize':
        if (!value) {
          return 'Ukuran halaman wajib dipilih';
        }
        return undefined;
      case 'amount':
        if (typeof value === 'number' && value <= 0) {
          return 'Nominal harus lebih dari 0';
        }
        return undefined;
      default:
        return undefined;
    }
  }, []);

  const handleBlur = (name: keyof FormSchema) => {
    setTouched((prev: TouchedFields) => ({ ...prev, [name]: true }));
    const error = validateField(name, formData[name]);
    setErrors((prev: FormErrors) => ({ ...prev, [name]: error }));
  };

  const handleChange = (name: keyof FormSchema, value: string | number) => {
    setFormData((prev: FormSchema) => ({ ...prev, [name]: value }));
    if (touched[name]) {
      const error = validateField(name, value);
      setErrors((prev: FormErrors) => ({ ...prev, [name]: error }));
    }
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    const numberValue = value ? parseInt(value, 10) : 0;
    handleChange('amount', numberValue);
  };

  const isValid = useCallback((): boolean => {
    const newErrors: FormErrors = {};
    let hasError = false;
    
    (Object.keys(formData) as Array<keyof FormSchema>).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) {
        newErrors[key] = error;
        hasError = true;
      }
    });
    
    setErrors(newErrors);
    setTouched({
      title: true,
      content: true,
      pageSize: true,
      amount: true,
    });
    
    return !hasError;
  }, [formData, validateField]);

  const handleSubmit = async () => {
    if (!isValid()) return;
    
    setSuccessMessage('');
    const result = await generatePdf(formData);
    
    if (result.success) {
      const newItem = {
        id: crypto.randomUUID(),
        ...formData,
        date: new Date().toISOString(),
      };
      addHistory(newItem);
      setSuccessMessage(result.message);
      setFormData({
        title: '',
        content: '',
        pageSize: 'A4',
        amount: 0,
      });
      setErrors({});
      setTouched({});
    } else {
      alert(result.message);
    }
  };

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

  const showError = (name: keyof FormSchema): boolean => {
    return touched[name] === true && !!errors[name];
  };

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
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Page Size */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">
                    Ukuran Halaman <span className="text-red-500">*</span>
                  </label>
                  <Select
                    value={formData.pageSize}
                    onChange={(e) => handleChange('pageSize', e.target.value as PageSize)}
                    error={showError('pageSize') ? errors.pageSize : undefined}
                    options={['A4', 'A5', 'Letter']}
                    placeholder="Pilih ukuran..."
                    onBlur={() => handleBlur('pageSize')}
                  />
                </div>

                {/* Judul Laporan */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">
                    Judul Laporan <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={formData.title}
                    onChange={(e) => handleChange('title', e.target.value)}
                    placeholder="Masukkan judul laporan..."
                    error={showError('title') ? errors.title : undefined}
                    maxLength={100}
                    onBlur={() => handleBlur('title')}
                  />
                </div>
              </div>

              {/* Deskripsi */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  Deskripsi / Isi Laporan <span className="text-red-500">*</span>
                </label>
                <Textarea
                  value={formData.content}
                  onChange={(e) => handleChange('content', e.target.value)}
                  placeholder="Masukkan isi laporan..."
                  error={showError('content') ? errors.content : undefined}
                  className="min-h-[100px]"
                  onBlur={() => handleBlur('content')}
                />
                <p className="text-xs text-slate-500">
                  {formData.content.length}/10 minimal karakter
                </p>
              </div>

              {/* Nominal */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">
                  Nominal (Rp) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium">
                    Rp
                  </span>
                  <input
                    type="text"
                    value={formData.amount > 0 ? formatRupiahDisplay(formData.amount) : ''}
                    onChange={handleAmountChange}
                    placeholder="0"
                    className={`w-full h-10 pl-10 pr-4 rounded-md border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 transition-colors ${
                        showError('amount') ? 'border-red-500 focus:ring-red-500' : 'border-slate-200'
                      }`}
                    onBlur={() => handleBlur('amount')}
                  />
                </div>
                {showError('amount') && (
                  <p className="text-xs text-red-500">{errors.amount}</p>
                )}
              </div>

              {/* Submit Button */}
              <Button
                onClick={handleSubmit}
                className="w-full md:w-auto mt-4"
                disabled={isGenerating}
                loading={isGenerating}
              >
                Generate PDF
              </Button>
            </div>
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
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-slate-50">
                      <th className="text-left py-3 px-4 font-medium text-slate-600">No</th>
                      <th className="text-left py-3 px-4 font-medium text-slate-600">Judul</th>
                      <th className="text-left py-3 px-4 font-medium text-slate-600">Size</th>
                      <th className="text-left py-3 px-4 font-medium text-slate-600">Nominal</th>
                      <th className="text-left py-3 px-4 font-medium text-slate-600">Tanggal</th>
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
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
