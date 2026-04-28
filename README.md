# TaskFlow — Kanban Proje Yönetim Tahtası

Küçük yazılım ekipleri için Trello benzeri, sürükle-bırak destekli modern Kanban proje yönetim aracı.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![dnd-kit](https://img.shields.io/badge/dnd--kit-6-purple)

## 🎯 Özellikler

- **Kullanıcı Yönetimi** — Hesap oluşturma ve giriş yapma
- **Board Yönetimi** — Birden fazla board oluşturma, düzenleme ve silme
- **Sütun Yönetimi** — Sütun ekleme, adını düzenleme, silme ve sürükle-bırak ile sıralama
- **Kart Yönetimi** — Kart ekleme, düzenleme (başlık, açıklama), silme
- **Sürükle-Bırak** — Kartları sütunlar arası taşıma, sütunları yeniden sıralama
- **Etiketler** — Renk kodlu etiketlerle kartları kategorize etme
- **Son Teslim Tarihi** — Kartlara due date ekleme
- **Veri Kalıcılığı** — Sayfa yenilemesinde tüm veriler korunur (localStorage)
- **Mobil Uyumluluk** — Touch destekli sürükle-bırak, responsive tasarım
- **Premium Tasarım** — Dark mode, glassmorphism, micro-animasyonlar

## 🛠 Teknoloji Yığını

| Katman | Teknoloji | Seçim Gerekçesi |
|---|---|---|
| **Framework** | Next.js 16 (App Router) | Vercel-native, SSR/SSG, dosya tabanlı routing |
| **Dil** | TypeScript | Tip güvenliği, geliştirici deneyimi |
| **Sürükle-Bırak** | @dnd-kit/core + @dnd-kit/sortable | Modern, modüler, sıfır bağımlılık, aktif bakım |
| **Sıralama** | fractional-indexing | Tek kart güncellemeyle verimli sıralama |
| **State** | Zustand | Hafif, minimal boilerplate, performanslı |
| **Stil** | Vanilla CSS (CSS Variables) | Tam kontrol, sıfır bağımlılık |
| **Font** | Inter (Google Fonts) | Modern, okunabilir |

## 📁 Proje Yapısı

```
sa/
├── app/
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Landing (auth yönlendirme)
│   ├── globals.css             # Tasarım sistemi
│   ├── auth/
│   │   ├── login/page.tsx      # Giriş sayfası
│   │   └── register/page.tsx   # Kayıt sayfası
│   ├── dashboard/page.tsx      # Board listesi
│   └── board/[id]/page.tsx     # Kanban tahtası
├── components/board/
│   ├── KanbanBoard.tsx         # DndContext, drag handlers
│   ├── KanbanColumn.tsx        # Sortable + droppable sütun
│   ├── KanbanCard.tsx          # Sortable kart
│   ├── CardDetailModal.tsx     # Kart düzenleme modalı
│   ├── AddCardForm.tsx         # Kart ekleme formu
│   └── AddColumnForm.tsx       # Sütun ekleme formu
├── lib/
│   ├── types.ts                # TypeScript tipleri
│   ├── store.ts                # Zustand store
│   ├── storage.ts              # localStorage CRUD
│   ├── auth.ts                 # Auth fonksiyonları
│   └── ordering.ts             # Fractional indexing
```

## 🔑 Tasarım Kararları

### Sürükle-Bırak Kütüphanesi: dnd-kit

| Kriter | dnd-kit ✅ | @hello-pangea/dnd | SortableJS | Native DnD |
|---|---|---|---|---|
| React Uyumluluğu | ✅ Native | ✅ Fork | ⚠️ Wrapper | ⚠️ Manuel |
| Mobil Destek | ✅ TouchSensor | ✅ | ✅ | ❌ |
| Bundle Boyutu | ~15KB | ~35KB | ~40KB | 0KB |
| Bakım | ✅ Aktif | ⚠️ Topluluk | ✅ Aktif | N/A |
| Özelleştirme | ✅ Yüksek | ❌ Opinionated | ✅ Yüksek | ✅ |

### Sıralama: Fractional Indexing

Her kart ve sütuna string tipinde bir `position` değeri atanır. Kart taşındığında sadece o kartın position'ı güncellenir — diğer kartlara dokunulmaz. Bu yaklaşım O(1) güncelleme sağlar.

### Veri Modeli

```
User → Board[] → Column[] → Card[]
```

Her seviye kendi `position` alanıyla bağımsız sıralanır.

## 🚀 Kurulum

```bash
# Bağımlılıkları yükle
npm install

# Geliştirme sunucusu
npm run dev

# Production build
npm run build
npm start
```

## 🌐 Vercel Deploy

```bash
# Vercel CLI ile
npm i -g vercel
vercel

# Veya GitHub'a push edip Vercel Dashboard'dan import edin
```

## 📱 Mobil Kullanım

- **Touch Sensor** ile dokunarak sürükleme
- 200ms gecikme + 5px tolerans ile yanlış dokunma önleme
- Responsive layout — tek sütun görünümü küçük ekranlarda
- Keyboard Sensor ile erişilebilirlik desteği

## 📋 48 Saatlik Odak

| Odak | Durum |
|---|---|
| Mükemmel sürükle-bırak deneyimi | ✅ |
| Sağlam sıralama mantığı | ✅ |
| Temiz veri modeli | ✅ |
| Premium dark mode tasarım | ✅ |
| Etiket ve due date desteği | ✅ |
| Sütun sıralama | ✅ |
| Mobil responsive | ✅ |

> Vercel Deployment tetiklemek için güncellendi.
