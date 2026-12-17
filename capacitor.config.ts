import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.qurany.app",
  appName: "Alqurany",
  webDir: "dist",
  backgroundColor: "#f2f7fc",
  plugins: {
    CapacitorSQLite: {
      androidIsEncryption: false,
    },
  },
};

export default config;
