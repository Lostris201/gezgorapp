# Gezgor - AI Destekli Mekan ve Rota Öneri Sistemi

Gezgor, kullanıcıların bütçesi, konumu ve sosyal durumu gibi verilere dayanarak yapay zeka ile mekan ve rota önerileri sunan bir mobil uygulamadır.

## Özellikler

- 🎯 **Akıllı Mekan Önerisi**: AI destekli önerileri ile kullanıcıya uygun mekanları bulur
- 📍 **Konum Bazlı Filtreleme**: İl ve ilçe bazında mekan arama
- 💰 **Bütçe Filtreleme**: Düşük, orta, yüksek bütçe seçenekleri
- 👥 **Kişi Tipi Filtreleme**: Sevgili, arkadaş, turist, aile, yalnız seçenekleri
- 🎨 **Kategori Bazlı Arama**: Yeme-içme, eğlence, kültür-sanat, doğa-gezi, alışveriş
- 🗺️ **Harita Entegrasyonu**: Google Maps ile mekan konumları ve rota planlama
- 🚗 **Çoklu Ulaşım Seçenekleri**: Yürüyerek, araçla, toplu taşıma rotaları
- ⭐ **Detaylı Mekan Bilgileri**: Rating, fotoğraflar, yorumlar, atmosfer etiketleri

## Kurulum

### Gereksinimler

- Node.js 18+
- React Native CLI
- Android Studio (Android geliştirme için)
- Xcode (iOS geliştirme için)
- Google Places API Key
- Google Maps API Key

### Adımlar

1. **Bağımlılıkları yükleyin**
   ```bash
   npm install
   ```

2. **iOS için CocoaPods yükleyin**
   ```bash
   cd ios && pod install && cd ..
   ```

3. **API Anahtarlarını yapılandırın**
   
   `src/config/index.ts` dosyasını düzenleyin:
   ```typescript
   export const config = {
     GOOGLE_PLACES_API_KEY: 'YOUR_ACTUAL_GOOGLE_PLACES_API_KEY',
     GOOGLE_MAPS_API_KEY: 'YOUR_ACTUAL_GOOGLE_MAPS_API_KEY',
     // ...
   };
   ```

4. **Android için Google Maps yapılandırması**
   
   `android/app/src/main/AndroidManifest.xml` dosyasına ekleyin:
   ```xml
   <meta-data
     android:name="com.google.android.geo.API_KEY"
     android:value="YOUR_GOOGLE_MAPS_API_KEY"/>
   ```

5. **iOS için Google Maps yapılandırması**
   
   `ios/GezgorApp/AppDelegate.swift` dosyasına ekleyin:
   ```swift
   import GoogleMaps
   
   // didFinishLaunchingWithOptions içinde:
   GMSServices.provideAPIKey("YOUR_GOOGLE_MAPS_API_KEY")
   ```

### Çalıştırma

**Android:**
```bash
npx react-native run-android
```

**iOS:**
```bash
npx react-native run-ios
```

## API Anahtarları Alma

### Google Places API

1. [Google Cloud Console](https://console.cloud.google.com/) giriş yapın
2. Yeni proje oluşturun veya mevcut projeyi seçin
3. "APIs & Services" > "Library" bölümüne gidin
4. "Places API" arayın ve etkinleştirin
5. "Credentials" bölümünde API anahtarı oluşturun
6. API anahtarını kopyalayıp config dosyasına ekleyin

### Google Maps API

1. Aynı projede "Maps SDK for Android" ve "Maps SDK for iOS" API'lerini etkinleştirin
2. Aynı API anahtarını kullanabilir veya yeni bir tane oluşturabilirsiniz

## Proje Yapısı

```
src/
├── components/          # Yeniden kullanılabilir UI bileşenleri
│   └── VenueCard.tsx   # Mekan kartı bileşeni
├── config/             # Konfigürasyon dosyaları
│   └── index.ts        # API anahtarları ve ayarlar
├── navigation/         # Navigasyon konfigürasyonu
│   └── AppNavigator.tsx
├── screens/            # Ekran bileşenleri
│   ├── HomeScreen.tsx  # Ana ekran (kullanıcı girişi)
│   ├── RecommendationsScreen.tsx # Öneri listesi
│   ├── VenueDetailsScreen.tsx    # Mekan detayları
│   └── RouteMapScreen.tsx        # Rota haritası
├── services/           # API ve iş mantığı servisleri
│   ├── aiRecommendationService.ts # AI öneri algoritması
│   └── placesService.ts          # Google Places API entegrasyonu
└── types/              # TypeScript tip tanımları
    └── index.ts
```

## AI Öneri Algoritması

Gezgor, çoklu faktör analizi ile akıllı önerilerde bulunur:

1. **Bütçe Uyumluluğu** (25% ağırlık): Kullanıcının bütçesine uygun mekanları öncelik verir
2. **Kişi Tipi Uyumu** (25% ağırlık): Sosyal duruma göre atmosfer analizi
3. **Atmosfer Analizi** (20% ağırlık): Yorum analizi ile mekan atmosferini değerlendirir
4. **Rating Skoru** (20% ağırlık): Google'dan gelen kullanıcı puanları
5. **Mesafe Faktörü** (10% ağırlık): Kullanıcının konumuna yakınlık

### NLP (Doğal Dil İşleme) Özellikleri

- Yorum metinlerinden anahtar kelime çıkarımı
- Atmosfer etiketleme (romantik, eğlenceli, sakin, vb.)
- Kişi tipi ile mekan uyumluluğunu değerlendirme

## Ekranlar

### 1. Ana Ekran (HomeScreen)
- Şehir ve ilçe seçimi
- Bütçe seçeneği (Düşük/Orta/Yüksek)
- Kişi tipi seçimi (Sevgiliyle/Arkadaşlarla/Turistle/Aileyle/Yalnız)
- Mekan kategorisi seçimi (Yeme-İçme/Eğlence/Kültür & Sanat/Doğa & Gezi/Alışveriş)

### 2. Öneriler Ekranı (RecommendationsScreen)
- AI tarafından önerilen mekanların listesi
- Mekan kartları (fotoğraf, isim, kategori, puan, bütçe)
- Rota için mekan seçme özelliği
- Filtre özeti gösterimi

### 3. Mekan Detayları (VenueDetailsScreen)
- Mekan fotoğrafları
- Detaylı bilgiler (puan, adres, kategori)
- Atmosfer etiketleri
- Kullanıcı yorumları
- Konum haritası
- Yol tarifi alma butonu

### 4. Rota Haritası (RouteMapScreen)
- Seçilen mekanları gösteren interaktif harita
- Ulaşım türü seçimi (Yürüyerek/Araçla/Toplu Taşıma)
- Optimize edilmiş rota gösterimi
- Mesafe ve süre bilgileri
- Navigasyon başlatma özelliği

🚀 **Gezgor ile keşfetmeye başlayın!**