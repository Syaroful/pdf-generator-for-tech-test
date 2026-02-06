# 📄 PDF Report Generator (React + TypeScript + Shadcn UI)

Dashboard untuk generate laporan PDF dengan **Shadcn UI design**, **live validation dengan Zod**, dan **real PDF download**.

---

## ✨ Fitur

- ✅ **Shadcn UI Design** - Clean, modern, consistent
- ✅ **Live Validation** - Error muncul saat mengetik (bukan setelah submit)
- ✅ **Zod Validation** - Type-safe validation
- ✅ **Dropdown Page Size**: A4, A5, Letter
- ✅ **Currency Input** - Format Rupiah dengan prefix Rp
- ✅ **Generate PDF** - **REAL PDF DOWNLOAD**
- ✅ **History Table** - Selalu di bawah (desktop & mobile)
- ✅ **Responsive Design** (320px - 1920px)

---

## 🛠️ Teknologi

| Komponen | Teknologi |
|----------|-----------|
| Framework | React 18.2 |
| Bahasa | TypeScript 5.3 |
| Build Tool | Vite 5.0 |
| Styling | Tailwind CSS 3.4 |
| Validation | Zod + react-hook-form |
| Icons | Lucide React |
| PDF Library | jspdf + jspdf-autotable |

---

## 📁 Struktur Project (Shadcn-style)

```
pdf-report-generator/
├── public/
│   └── vite.svg
├── src/
│   ├── components/
│   │   ├── ui/                      # Shadcn-style Components
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Select.tsx
│   │   │   ├── Textarea.tsx
│   │   │   └── index.ts
│   │   └── PdfForm.tsx              # Main Form Component
│   ├── hooks/                       # Business Logic
│   │   ├── useCurrency.ts
│   │   ├── useHistory.ts
│   │   └── usePdfGenerator.ts
│   ├── types/
│   │   └── index.ts                 # Zod Schema
│   ├── App.tsx
│   ├── index.css                    # Shadcn CSS Variables
│   └── main.tsx
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

---

## 🎨 Shadcn UI Features

### Design System
- **Variables-based CSS** - Konsisten dengan Shadcn
- **Clean borders** - Garis halus
- **Muted colors** - Warna yang tidak mencolok
- **Proper spacing** - Jarak yang konsisten
- **Focus states** - Outline saat focus

### Components
```typescript
// Input dengan error state
<Input error={errors.title?.message} />

// Select dengan error
<Select error={errors.pageSize?.message} />

// Button dengan loading
<Button loading={isGenerating}>Generate</Button>
```

---

## 🔧 Live Validation (Zod + react-hook-form)

```typescript
// Zod Schema
const formSchema = z.object({
  title: z.string()
    .min(5, 'Judul minimal 5 karakter')
    .max(100, 'Judul maksimal 100 karakter'),
  content: z.string()
    .min(10, 'Deskripsi minimal 10 karakter'),
  pageSize: z.enum(['A4', 'A5', 'Letter']),
  amount: z.number()
    .min(1, 'Nominal harus lebih dari 0'),
});

// React Hook Form dengan mode: 'onChange'
const { 
  register, 
  handleSubmit, 
  watch,
  formState: { errors, isValid },
} = useForm<FormSchema>({
  resolver: zodResolver(formSchema),
  mode: 'onChange', // Live validation!
});
```

**Error muncul saat kamu mengetik** - tidak perlu tombol submit dulu!

---

## 🚀 Cara Menjalankan

### 1. Install Dependencies
```bash
cd /Volumes/minchy-ssd/Code/Website/pdf-report-generator
npm install
```

### 2. Jalankan Development Server
```bash
npm run dev
```

Server berjalan di **http://localhost:5173**

### 3. Build untuk Production
```bash
npm run build
```

---

## 📱 Responsive Layout

### Desktop (> 1024px)
```
┌─────────────────────────────────────────────────┐
│ HEADER: PDF Report Generator                   │
├─────────────────────────────────────────────────┤
│                                                  │
│  ┌─────────────────────────────────────────┐    │
│  │           Form Input                    │    │
│  │                                         │    │
│  │  [Dropdown]  [Text Input]              │    │
│  │  [Textarea]                            │    │
│  │  [Rp Input]                            │    │
│  │  [GENERATE PDF BUTTON]                 │    │
│  └─────────────────────────────────────────┘    │
│                                                  │
├─────────────────────────────────────────────────┤
│                                                  │
│  ┌─────────────────────────────────────────┐    │
│  │         History Table (BOTTOM)         │    │
│  │                                         │    │
│  │  No | Judul | Size | Nominal | Tanggal│    │
│  │  1  | Laporan... | A4 | Rp 10.000 | ... │    │
│  │                                         │    │
│  └─────────────────────────────────────────┘    │
│                                                  │
└─────────────────────────────────────────────────┘
```

### Mobile (< 640px)
```
┌─────────────────────┐
│ HEADER              │
├─────────────────────┤
│                     │
│  Form Input         │
│  [Dropdown]         │
│  [Text Input]       │
│  [Textarea]         │
│  [Rp Input]          │
│  [GENERATE PDF]     │
│                     │
├─────────────────────┤
│                     │
│  History (BOTTOM)   │
│                     │
│  No | Judul | Size │
│  1  | Laporan... |A4│
│                     │
└─────────────────────┘
```

---

## 📋 Fitur Detail

### Form Validation
| Field | Rules | Live Validation |
|-------|-------|-----------------|
| Judul | 5-100 karakter | ✅ |
| Page Size | Required | ✅ |
| Deskripsi | Minimal 10 karakter | ✅ |
| Nominal | > 0 | ✅ |

### UI Features
- **Error messages** - Merah, muncul saat typing
- **Character counter** - Di bawah textarea
- **Required indicators** - Tanda * merah
- **Loading states** - Spinner pada button
- **Success toast** - Alert saat berhasil

---

## 🎯 UX Improvements

### Before (Submit-time validation)
1. User isi form
2. Klik submit
3. Error baru muncul

### After (Live validation)
1. User mulai ketik
2. Error langsung muncul (jika ada)
3. User bisa perbaiki sambil ketik
4. Submit hanya jika valid

---

## 📦 Dependencies Tambahan

```json
{
  "zod": "^3.22.4",
  "react-hook-form": "^7.49.0",
  "@hookform/resolvers": "^3.3.2",
  "lucide-react": "^0.303.0"
}
```

---

## ✅ Testing Checklist

- [x] Live validation bekerja saat mengetik
- [x] Error messages tampil dengan benar
- [x] History table selalu di bawah
- [x] Responsive di mobile & desktop
- [x] PDF ter-download dengan benar
- [x] Shadcn UI style konsisten
- [x] TypeScript strict mode
- [x] Clean code architecture

---

**Built with ❤️ by Syaroful Minchy**

**Tanggal: 6 Februari 2026**
