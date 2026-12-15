// Antarmuka murotal latar belakang native (Android).
//
// Hanya dipakai bila pengguna menekan tombol mode latar belakang.
// Di native, pemutaran pindah ke foreground service Android
// (MurotalService) sehingga tetap bunyi saat aplikasi ditutup atau
// layar mati, lengkap dengan notifikasi dan kontrol media.
// Di web tidak ada layanan latar belakang: semua perintah menolak
// dengan pesan jelas dan addStateListener mengembalikan fungsi kosong.

import {
  Capacitor,
  registerPlugin,
  type PluginListenerHandle,
} from "@capacitor/core";

export interface MurotalNativeState {
  playing: boolean;
  verse: number;
  chapter: number;
  background: boolean;
  // Service masih jalan (bunyi atau jeda). false berarti berhenti
  // dari notifikasi atau surah selesai, pemutar harus dibersihkan.
  active: boolean;
}

export interface MurotalStartOptions {
  chapter: number;
  chapterName: string;
  reciterName: string;
  startVerse: number;
  // URL MP3 per ayat, indeks 0 = ayat 1.
  urls: string[];
}

interface MurotalPlugin {
  start(options: MurotalStartOptions): Promise<void>;
  pause(): Promise<void>;
  resume(): Promise<void>;
  stop(): Promise<void>;
  next(): Promise<void>;
  previous(): Promise<void>;
  addListener(
    eventName: "state",
    listenerFunc: (state: MurotalNativeState) => void,
  ): Promise<PluginListenerHandle>;
}

const nativePlugin = registerPlugin<MurotalPlugin>("Murotal");

const WEB_MESSAGE =
  "Murotal latar belakang hanya tersedia di aplikasi Android Alqurany.";

function ensureNative(): void {
  if (!Capacitor.isNativePlatform()) {
    throw new Error(WEB_MESSAGE);
  }
}

export const murotalNative = {
  isAvailable(): boolean {
    return Capacitor.isNativePlatform();
  },

  async start(options: MurotalStartOptions): Promise<void> {
    ensureNative();
    await nativePlugin.start(options);
  },

  async pause(): Promise<void> {
    ensureNative();
    await nativePlugin.pause();
  },

  async resume(): Promise<void> {
    ensureNative();
    await nativePlugin.resume();
  },

  async stop(): Promise<void> {
    ensureNative();
    await nativePlugin.stop();
  },

  async next(): Promise<void> {
    ensureNative();
    await nativePlugin.next();
  },

  async previous(): Promise<void> {
    ensureNative();
    await nativePlugin.previous();
  },

  async addStateListener(
    cb: (state: MurotalNativeState) => void,
  ): Promise<() => void> {
    if (!Capacitor.isNativePlatform()) {
      return () => {};
    }
    const handle = await nativePlugin.addListener("state", cb);
    return () => {
      void handle.remove();
    };
  },
};
