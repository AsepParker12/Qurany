import { Capacitor, registerPlugin } from "@capacitor/core";

// Lokasi native Android. navigator.geolocation di WebView tidak
// meminta izin runtime dan tidak dikabulkan WebChromeClient, jadi
// tombol "Gunakan lokasi saya" selalu gagal di HP. Di Android
// plugin native yang meminta izin dan membaca LocationManager,
// navigator hanya cadangan untuk web.

export interface CurrentPosition {
  latitude: number;
  longitude: number;
  accuracy: number;
  // Nama wilayah dari Geocoder Android, kosong bila tidak ketemu.
  label: string;
}

interface LocationPlugin {
  getCurrentPosition(): Promise<CurrentPosition>;
}

const nativePlugin = registerPlugin<LocationPlugin>("Location");

// Pesan gagal singkat, tanpa keterangan berlebih.
export function locationErrorMessage(code: string | undefined): string {
  switch (code) {
    case "PERMISSION_DENIED":
      return "Izin lokasi ditolak. Ketuk ikon lokasi di atas, atau ikon pin untuk pilih wilayah.";
    case "LOCATION_OFF":
      return "Lokasi HP mati. Nyalakan lokasi, atau ketuk ikon pin.";
    case "NO_PROVIDER":
      return "Provider lokasi mati. Nyalakan lokasi, atau ketuk ikon pin.";
    case "TIMEOUT":
      return "Lokasi tidak terbaca dalam 30 detik. Coba di luar ruangan, atau ketuk ikon pin.";
    default:
      return "Lokasi tidak terbaca. Coba lagi, atau ketuk ikon pin.";
  }
}

function errorCode(err: unknown): string | undefined {
  if (err && typeof err === "object" && "code" in err) {
    const code = (err as { code?: unknown }).code;
    return typeof code === "string" ? code : undefined;
  }
  return undefined;
}

export const locationNative = {
  isAvailable(): boolean {
    return Capacitor.isNativePlatform();
  },

  async getCurrentPosition(): Promise<CurrentPosition> {
    if (Capacitor.isNativePlatform()) {
      try {
        // Penjaga terakhir: tombol tidak boleh menggantung selamanya
        // kalau plugin native tidak menjawab.
        return await Promise.race([
          nativePlugin.getCurrentPosition(),
          new Promise<CurrentPosition>((_resolve, reject) =>
            window.setTimeout(
              () => reject(Object.assign(new Error("timeout"), { code: "TIMEOUT" })),
              40000,
            ),
          ),
        ]);
      } catch (err) {
        throw new Error(locationErrorMessage(errorCode(err)), { cause: err });
      }
    }
    if (!("geolocation" in navigator)) {
      throw new Error(locationErrorMessage("UNAVAILABLE"));
    }
    return new Promise<CurrentPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) =>
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            label: "",
          }),
        (err) =>
          reject(
            new Error(
              locationErrorMessage(
                err.code === err.PERMISSION_DENIED
                  ? "PERMISSION_DENIED"
                  : "UNAVAILABLE",
              ),
            ),
          ),
        { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 },
      );
    });
  },
};
