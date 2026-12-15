import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.qurany.app",
  appName: "Alqurany",
  webDir: "dist",
  backgroundColor: "#faf6ee",
  plugins: {
    CapacitorSQLite: {
      androidIsEncryption: false,
    },
  },
};

export default config;
