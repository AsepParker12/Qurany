import { Capacitor, registerPlugin, type PluginListenerHandle } from "@capacitor/core";

// Kompas native Android. DeviceOrientation WebView lama kebacanya di
// MIUI, sensor native heading pertamanya datang hampir seketika.

export interface CompassHeading {
  heading: number;
  // SensorManager: 0 tidak bisa dipercaya, 1 rendah, 2 sedang, 3 tinggi.
  accuracy: number;
}

interface CompassPlugin {
  start(): Promise<{ available: boolean }>;
  stop(): Promise<void>;
  addListener(
    eventName: "heading",
    listener: (data: CompassHeading) => void,
  ): Promise<PluginListenerHandle>;
}

const nativePlugin = registerPlugin<CompassPlugin>("Compass");

export const compassNative = {
  isAvailable(): boolean {
    return Capacitor.isNativePlatform();
  },

  async start(
    onHeading: (data: CompassHeading) => void,
  ): Promise<{ available: boolean; remove: () => Promise<void> }> {
    const handle = await nativePlugin.addListener("heading", onHeading);
    const result = await nativePlugin.start();
    return {
      available: result.available,
      remove: async () => {
        await handle.remove();
        await nativePlugin.stop().catch(() => {});
      },
    };
  },
};
