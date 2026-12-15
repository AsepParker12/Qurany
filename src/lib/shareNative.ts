import { Capacitor, registerPlugin } from "@capacitor/core";

// Bagikan lewat lembar bagikan Android asli (Intent ACTION_SEND).
// navigator.share tidak tersedia di WebView Android, itu sebab tombol
// Bagikan sebelumnya tidak membuka apa pun di HP.
interface SharePlugin {
  share(options: { title: string; text: string }): Promise<void>;
}

const nativePlugin = registerPlugin<SharePlugin>("Share");

export const shareNative = {
  isAvailable(): boolean {
    return Capacitor.isNativePlatform();
  },
  async share(title: string, text: string): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      throw new Error("Bagikan native hanya tersedia di aplikasi Android Alqurany.");
    }
    await nativePlugin.share({ title, text });
  },
};
