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
      return "Izin lokasi ditolak. Isi wilayah manual di bawah.";
    case "LOCATION_OFF":
      return "Lokasi HP mati. Nyalakan lokasi, atau isi manual.";
    default:
      return "Lokasi tidak terbaca. Coba lagi, atau isi manual.";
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
        return await nativePlugin.getCurrentPosition();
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
