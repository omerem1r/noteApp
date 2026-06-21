# My Note Assistant

## Öğrenci Bilgileri

* **Ad Soyad:** Ömer Emir
* **Öğrenci Numarası:** 24010509007

---

# Projenin Amacı ve Kısa Açıklaması

**My Note Assistant**, yapay zeka destekli gelişmiş bir not alma uygulamasıdır.

Bu uygulama sayesinde kullanıcılar;

* Not oluşturabilir,
* Görsellerde bulunan metinleri nota dönüştürebilir,
* Yapay zeka yardımıyla yazım hatalarını düzeltebilir,
* Notlarını özetleyebilir veya kısaltabilir,
* Notları farklı resmiyet seviyelerinde yeniden yazdırabilir,
* Daha düzenli ve okunabilir içerikler oluşturabilir.

Projenin temel geliştirme süreci Google AI Studio kullanılarak gerçekleştirilmiştir. Kullanıcı arayüzü tasarımı ise Stitch platformundan yararlanılarak hazırlanmıştır.

---

# Kullanılan Teknolojiler / Kütüphaneler

* React 19
* TypeScript
* Vite
* Google Gemini API
* Tailwind CSS
* Express.js
* Lucide React
* Motion
* Mammoth
* PDF.js
* Dotenv
* HTML5
* CSS3

---

# Proje Klasör Yapısı

```text
noteApp
│
├── src
│   ├── lib
│   │   └── gemini.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
│
├── .env.example
├── .gitignore
├── index.html
├── metadata.json
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

---

# Kurulum Adımları

1. Projeyi GitHub üzerinden indiriniz.

```bash
git clone https://github.com/omerem1r/noteApp.git
```

2. Proje klasörüne geçiniz.

```bash
cd noteApp
```

3. Gerekli paketleri yükleyiniz.

```bash
npm install
```

4. Gerekli ortam değişkenlerini (.env) tanımlayınız.

Bu proje taslak olarak geliştirilmiştir ve mimarisi Gemini API entegrasyonu üzerine kurgulanmıştır. Uygulamanın tam kapasite çalışabilmesi için ana dizinde gizli bir `.env` dosyası oluşturulmalı ve içerisine aşağıdaki gibi bir Gemini API anahtarı tanımlanmalıdır:

```env
GEMINI_API_KEY=kendi_api_anahtarinizi_buraya_yaziniz
```

5. Uygulamayı çalıştırınız.

```bash
npm run dev
```

---

# Çalıştırma / Kullanım Talimatları

1. Uygulamayı başlatınız.
2. Yeni bir not oluşturunuz.
3. İsteğe bağlı olarak görsel yükleyiniz.
4. Yapay zeka özelliklerini kullanarak:
   * Yazım hatalarını düzeltiniz,
   * Notları özetleyiniz,
   * İçeriği kısaltınız,
   * Metni farklı üsluplarda yeniden oluşturunuz.
5. Düzenlenen notları kullanmaya devam ediniz.

---

# Ekran Görüntüleri

https://i.postimg.cc/ZRTNYf16/note-App.png

---

# GitHub Proje Bağlantısı

https://github.com/omerem1r/noteApp

---

# Kaynakça

* Google AI Studio
* Gemini API Documentation
* Stitch

---
