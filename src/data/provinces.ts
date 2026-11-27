export interface Province {
  id: number;
  name: string;
  normalizedName: string;
  latitude: number;
  longitude: number;
  region: string;
}

// 81 Provinces of Turkey with standard coordinates (as robust fallback and instant index)
export const TURKEY_PROVINCES: Province[] = [
  { id: 1, name: "Adana", normalizedName: "adana", latitude: 37.0000, longitude: 35.3213, region: "Akdeniz" },
  { id: 2, name: "Adıyaman", normalizedName: "adiyaman", latitude: 37.7648, longitude: 38.2786, region: "Güneydoğu Anadolu" },
  { id: 3, name: "Afyonkarahisar", normalizedName: "afyonkarahisar", latitude: 38.7507, longitude: 30.5567, region: "Ege" },
  { id: 4, name: "Ağrı", normalizedName: "agri", latitude: 39.7191, longitude: 43.0503, region: "Doğu Anadolu" },
  { id: 5, name: "Amasya", normalizedName: "amasya", latitude: 40.6534, longitude: 35.8331, region: "Karadeniz" },
  { id: 6, name: "Ankara", normalizedName: "ankara", latitude: 39.9208, longitude: 32.8541, region: "İç Anadolu" },
  { id: 7, name: "Antalya", normalizedName: "antalya", latitude: 36.8841, longitude: 30.7056, region: "Akdeniz" },
  { id: 8, name: "Artvin", normalizedName: "artvin", latitude: 41.1828, longitude: 41.8183, region: "Karadeniz" },
  { id: 9, name: "Aydın", normalizedName: "aydin", latitude: 37.8444, longitude: 27.8458, region: "Ege" },
  { id: 10, name: "Balıkesir", normalizedName: "balikesir", latitude: 39.6484, longitude: 27.8826, region: "Marmara" },
  { id: 11, name: "Bilecik", normalizedName: "bilecik", latitude: 40.1451, longitude: 29.9799, region: "Marmara" },
  { id: 12, name: "Bingöl", normalizedName: "bingol", latitude: 38.8854, longitude: 40.4983, region: "Doğu Anadolu" },
  { id: 13, name: "Bitlis", normalizedName: "bitlis", latitude: 38.4006, longitude: 42.1095, region: "Doğu Anadolu" },
  { id: 14, name: "Bolu", normalizedName: "bolu", latitude: 40.7358, longitude: 31.6061, region: "Karadeniz" },
  { id: 15, name: "Burdur", normalizedName: "burdur", latitude: 37.7203, longitude: 30.2908, region: "Akdeniz" },
  { id: 16, name: "Bursa", normalizedName: "bursa", latitude: 40.1885, longitude: 29.0610, region: "Marmara" },
  { id: 17, name: "Çanakkale", normalizedName: "canakkale", latitude: 40.1553, longitude: 26.4142, region: "Marmara" },
  { id: 18, name: "Çankırı", normalizedName: "cankiri", latitude: 40.6013, longitude: 33.6134, region: "İç Anadolu" },
  { id: 19, name: "Çorum", normalizedName: "corum", latitude: 40.5506, longitude: 34.9556, region: "Karadeniz" },
  { id: 20, name: "Denizli", normalizedName: "denizli", latitude: 37.7765, longitude: 29.0864, region: "Ege" },
  { id: 21, name: "Diyarbakır", normalizedName: "diyarbakir", latitude: 37.9144, longitude: 40.2306, region: "Güneydoğu Anadolu" },
  { id: 22, name: "Edirne", normalizedName: "edirne", latitude: 41.6772, longitude: 26.5557, region: "Marmara" },
  { id: 23, name: "Elazığ", normalizedName: "elazig", latitude: 38.6810, longitude: 39.2264, region: "Doğu Anadolu" },
  { id: 24, name: "Erzincan", normalizedName: "erzincan", latitude: 39.7500, longitude: 39.5000, region: "Doğu Anadolu" },
  { id: 25, name: "Erzurum", normalizedName: "erzurum", latitude: 39.9043, longitude: 41.2679, region: "Doğu Anadolu" },
  { id: 26, name: "Eskişehir", normalizedName: "eskisehir", latitude: 39.7767, longitude: 30.5206, region: "İç Anadolu" },
  { id: 27, name: "Gaziantep", normalizedName: "gaziantep", latitude: 37.0662, longitude: 37.3833, region: "Güneydoğu Anadolu" },
  { id: 28, name: "Giresun", normalizedName: "giresun", latitude: 40.9128, longitude: 38.3895, region: "Karadeniz" },
  { id: 29, name: "Gümüşhane", normalizedName: "gumushane", latitude: 40.4600, longitude: 39.4814, region: "Karadeniz" },
  { id: 30, name: "Hakkâri", normalizedName: "hakkari", latitude: 37.5833, longitude: 43.7333, region: "Doğu Anadolu" },
  { id: 31, name: "Hatay", normalizedName: "hatay", latitude: 36.4018, longitude: 36.3498, region: "Akdeniz" },
  { id: 32, name: "Isparta", normalizedName: "isparta", latitude: 37.7648, longitude: 30.5566, region: "Akdeniz" },
  { id: 33, name: "Mersin", normalizedName: "mersin", latitude: 36.8000, longitude: 34.6333, region: "Akdeniz" },
  { id: 34, name: "İstanbul", normalizedName: "istanbul", latitude: 41.0082, longitude: 28.9784, region: "Marmara" },
  { id: 35, name: "İzmir", normalizedName: "izmir", latitude: 38.4192, longitude: 27.1287, region: "Ege" },
  { id: 36, name: "Kars", normalizedName: "kars", latitude: 40.6167, longitude: 43.1000, region: "Doğu Anadolu" },
  { id: 37, name: "Kastamonu", normalizedName: "kastamonu", latitude: 41.3887, longitude: 33.7827, region: "Karadeniz" },
  { id: 38, name: "Kayseri", normalizedName: "kayseri", latitude: 38.7312, longitude: 35.4787, region: "İç Anadolu" },
  { id: 39, name: "Kırklareli", normalizedName: "kirklareli", latitude: 41.7333, longitude: 27.2167, region: "Marmara" },
  { id: 40, name: "Kırşehir", normalizedName: "kirsehir", latitude: 39.1425, longitude: 34.1709, region: "İç Anadolu" },
  { id: 41, name: "Kocaeli", normalizedName: "kocaeli", latitude: 40.8533, longitude: 29.8815, region: "Marmara" },
  { id: 42, name: "Konya", normalizedName: "konya", latitude: 37.8667, longitude: 32.4833, region: "İç Anadolu" },
  { id: 43, name: "Kütahya", normalizedName: "kutahya", latitude: 39.4167, longitude: 29.9833, region: "Ege" },
  { id: 44, name: "Malatya", normalizedName: "malatya", latitude: 38.3552, longitude: 38.3095, region: "Doğu Anadolu" },
  { id: 45, name: "Manisa", normalizedName: "manisa", latitude: 38.6191, longitude: 27.4289, region: "Ege" },
  { id: 46, name: "Kahramanmaraş", normalizedName: "kahramanmaras", latitude: 37.5858, longitude: 36.9371, region: "Akdeniz" },
  { id: 47, name: "Mardin", normalizedName: "mardin", latitude: 37.3212, longitude: 40.7245, region: "Güneydoğu Anadolu" },
  { id: 48, name: "Muğla", normalizedName: "mugla", latitude: 37.2153, longitude: 28.3636, region: "Ege" },
  { id: 49, name: "Muş", normalizedName: "mus", latitude: 38.7432, longitude: 41.5064, region: "Doğu Anadolu" },
  { id: 50, name: "Nevşehir", normalizedName: "nevsehir", latitude: 38.6244, longitude: 34.7144, region: "İç Anadolu" },
  { id: 51, name: "Niğde", normalizedName: "nigde", latitude: 37.9667, longitude: 34.6833, region: "İç Anadolu" },
  { id: 52, name: "Ordu", normalizedName: "ordu", latitude: 40.9839, longitude: 37.8764, region: "Karadeniz" },
  { id: 53, name: "Rize", normalizedName: "rize", latitude: 41.0201, longitude: 40.5234, region: "Karadeniz" },
  { id: 54, name: "Sakarya", normalizedName: "sakarya", latitude: 40.7569, longitude: 30.3783, region: "Marmara" },
  { id: 55, name: "Samsun", normalizedName: "samsun", latitude: 41.2928, longitude: 36.3313, region: "Karadeniz" },
  { id: 56, name: "Siirt", normalizedName: "siirt", latitude: 37.9333, longitude: 41.9500, region: "Güneydoğu Anadolu" },
  { id: 57, name: "Sinop", normalizedName: "sinop", latitude: 42.0231, longitude: 35.1531, region: "Karadeniz" },
  { id: 58, name: "Sivas", normalizedName: "sivas", latitude: 39.7477, longitude: 37.0179, region: "İç Anadolu" },
  { id: 59, name: "Tekirdağ", normalizedName: "tekirdag", latitude: 40.9833, longitude: 27.5167, region: "Marmara" },
  { id: 60, name: "Tokat", normalizedName: "tokat", latitude: 40.3167, longitude: 36.5500, region: "Karadeniz" },
  { id: 61, name: "Trabzon", normalizedName: "trabzon", latitude: 41.0015, longitude: 39.7178, region: "Karadeniz" },
  { id: 62, name: "Tunceli", normalizedName: "tunceli", latitude: 39.1079, longitude: 39.5401, region: "Doğu Anadolu" },
  { id: 63, name: "Şanlıurfa", normalizedName: "sanliurfa", latitude: 37.1591, longitude: 38.7969, region: "Güneydoğu Anadolu" },
  { id: 64, name: "Uşak", normalizedName: "usak", latitude: 38.6823, longitude: 29.4082, region: "Ege" },
  { id: 65, name: "Van", normalizedName: "van", latitude: 38.4891, longitude: 43.4089, region: "Doğu Anadolu" },
  { id: 66, name: "Yozgat", normalizedName: "yozgat", latitude: 39.8181, longitude: 34.8147, region: "İç Anadolu" },
  { id: 67, name: "Zonguldak", normalizedName: "zonguldak", latitude: 41.4564, longitude: 31.7987, region: "Karadeniz" },
  { id: 68, name: "Aksaray", normalizedName: "aksaray", latitude: 38.3687, longitude: 34.0370, region: "İç Anadolu" },
  { id: 69, name: "Bayburt", normalizedName: "bayburt", latitude: 40.2552, longitude: 40.2249, region: "Karadeniz" },
  { id: 70, name: "Karaman", normalizedName: "karaman", latitude: 37.1759, longitude: 33.2287, region: "İç Anadolu" },
  { id: 71, name: "Kırıkkale", normalizedName: "kirikkale", latitude: 39.8468, longitude: 33.5153, region: "İç Anadolu" },
  { id: 72, name: "Batman", normalizedName: "batman", latitude: 37.8812, longitude: 41.1293, region: "Güneydoğu Anadolu" },
  { id: 73, name: "Şırnak", normalizedName: "sirnak", latitude: 37.5164, longitude: 42.4594, region: "Güneydoğu Anadolu" },
  { id: 74, name: "Bartın", normalizedName: "bartin", latitude: 41.6344, longitude: 32.3375, region: "Karadeniz" },
  { id: 75, name: "Ardahan", normalizedName: "ardahan", latitude: 41.1105, longitude: 42.7022, region: "Doğu Anadolu" },
  { id: 76, name: "Iğdır", normalizedName: "igdir", latitude: 39.9196, longitude: 44.0450, region: "Doğu Anadolu" },
  { id: 77, name: "Yalova", normalizedName: "yalova", latitude: 40.6550, longitude: 29.2769, region: "Marmara" },
  { id: 78, name: "Karabük", normalizedName: "karabuk", latitude: 41.2061, longitude: 32.6204, region: "Karadeniz" },
  { id: 79, name: "Kilis", normalizedName: "kilis", latitude: 36.7184, longitude: 37.1212, region: "Güneydoğu Anadolu" },
  { id: 80, name: "Osmaniye", normalizedName: "osmaniye", latitude: 37.0742, longitude: 36.2467, region: "Akdeniz" },
  { id: 81, name: "Düzce", normalizedName: "duzce", latitude: 40.8438, longitude: 31.1565, region: "Karadeniz" }
];

export function normalizeTurkish(text: string): string {
  return text
    .replace(/İ/g, "i")
    .replace(/I/g, "ı")
    .toLowerCase()
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .trim();
}
