package com.qurany.app;

import android.Manifest;
import android.content.Context;
import android.location.Address;
import android.location.Geocoder;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.content.pm.PackageManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Lokasi native untuk jadwal salat dan kiblat.
 *
 * navigator.geolocation di WebView Android tidak cukup: izin runtime
 * lokasi tidak pernah diminta ke pengguna dan WebChromeClient tidak
 * mengabulkan izin geolocation halaman, jadi di MIUI tombol
 * "Gunakan lokasi saya" selalu gagal. Plugin ini meminta izin
 * Android sungguhan lalu membaca LocationManager langsung.
 */
@CapacitorPlugin(
    name = "Location",
    permissions = {
        @Permission(
            strings = {
                Manifest.permission.ACCESS_FINE_LOCATION,
                Manifest.permission.ACCESS_COARSE_LOCATION
            },
            alias = "location"
        )
    }
)
public class LocationPlugin extends Plugin {

    // GPS di dalam rumah bisa lama, network MIUI kadang diam.
    // 30 detik memberi kesempatan keduanya, sesudah itu cadangan.
    private static final long TIMEOUT_MS = 30000;
    // Lokasi terakhir yang masih segar boleh langsung dipakai,
    // kota untuk jadwal salat tidak butuh ketepatan meteran.
    private static final long FRESH_MS = 10 * 60 * 1000;
    // Cadangan sesudah timeout: lokasi terakhir paling lama
    // seminggu, masih masuk akal untuk kota jadwal salat.
    private static final long FALLBACK_MS = 7 * 24 * 60 * 60 * 1000;
    // Nama wilayah tidak boleh menggantung tombol: Geocoder MIUI
    // bisa lama sekali atau tidak menjawab sama sekali.
    private static final long LABEL_TIMEOUT_MS = 3500;

    private LocationManager locationManager;
    private LocationListener listener;
    private Handler handler;
    private Runnable timeoutRunnable;
    private PluginCall pendingCall;

    @Override
    public void load() {
        locationManager =
            (LocationManager) getContext().getSystemService(Context.LOCATION_SERVICE);
        handler = new Handler(Looper.getMainLooper());
    }

    // Izin perkiraan (approximate) Android dan MIUI hanya memberi
    // ACCESS_COARSE_LOCATION. Capacitor menganggap alias izin gagal
    // kalau tidak SEMUA izin di alias itu diberikan, jadi memeriksa
    // getPermissionState("location") saja membuat lokasi selalu
    // ditolak padahal izin perkiraan cukup untuk kota. Periksa
    // izinnya satu-satu, salah satu saja cukup.
    private boolean hasFine() {
        return getContext().checkSelfPermission(
                Manifest.permission.ACCESS_FINE_LOCATION
            ) == PackageManager.PERMISSION_GRANTED;
    }

    private boolean hasCoarse() {
        return getContext().checkSelfPermission(
                Manifest.permission.ACCESS_COARSE_LOCATION
            ) == PackageManager.PERMISSION_GRANTED;
    }

    private boolean hasAnyLocationPermission() {
        return hasFine() || hasCoarse();
    }

    @PluginMethod
    public void getCurrentPosition(PluginCall call) {
        if (!hasAnyLocationPermission()) {
            requestPermissionForAlias("location", call, "locationCallback");
            return;
        }
        fetch(call);
    }

    @PermissionCallback
    public void locationCallback(PluginCall call) {
        if (!hasAnyLocationPermission()) {
            call.reject("Izin lokasi ditolak.", "PERMISSION_DENIED");
            return;
        }
        fetch(call);
    }

    private boolean locationEnabled() {
        if (locationManager == null) {
            return false;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            return locationManager.isLocationEnabled();
        }
        return providerEnabled(LocationManager.GPS_PROVIDER)
            || providerEnabled(LocationManager.NETWORK_PROVIDER);
    }

    private boolean providerEnabled(String provider) {
        try {
            return locationManager != null
                && locationManager.isProviderEnabled(provider);
        } catch (Exception e) {
            return false;
        }
    }

    private Location bestLastKnown(long maxAgeMs) {
        Location best = null;
        long now = System.currentTimeMillis();
        String[] providers = {
            LocationManager.GPS_PROVIDER,
            LocationManager.NETWORK_PROVIDER,
            LocationManager.PASSIVE_PROVIDER
        };
        for (String provider : providers) {
            try {
                Location location = locationManager.getLastKnownLocation(provider);
                if (location == null || now - location.getTime() > maxAgeMs) {
                    continue;
                }
                if (
                    best == null
                        || location.getTime() > best.getTime()
                ) {
                    best = location;
                }
            } catch (SecurityException | IllegalArgumentException ignored) {
                // Provider tidak ada atau izin dicabut, lewati.
            }
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            try {
                Location fused =
                    locationManager.getLastKnownLocation(LocationManager.FUSED_PROVIDER);
                if (
                    fused != null
                        && now - fused.getTime() <= maxAgeMs
                        && (best == null || fused.getTime() > best.getTime())
                ) {
                    best = fused;
                }
            } catch (SecurityException | IllegalArgumentException ignored) {
                // Lewati.
            }
        }
        return best;
    }

    private void fetch(PluginCall call) {
        if (locationManager == null) {
            call.reject("Lokasi tidak terbaca.", "UNAVAILABLE");
            return;
        }
        if (!locationEnabled()) {
            call.reject("Lokasi HP mati.", "LOCATION_OFF");
            return;
        }
        Location fresh = bestLastKnown(FRESH_MS);
        if (fresh != null) {
            resolveWithLabel(call, fresh);
            return;
        }
        stopListening();
        pendingCall = call;
        listener = new LocationListener() {
            @Override
            public void onLocationChanged(Location location) {
                PluginCall pending = pendingCall;
                stopListening();
                if (pending != null) {
                    resolveWithLabel(pending, location);
                }
            }

            @Override
            public void onProviderDisabled(String provider) {
                // Provider lain mungkin masih jalan, timeout yang
                // menentukan gagal atau tidak.
            }

            @Override
            public void onProviderEnabled(String provider) {}

            @Override
            public void onStatusChanged(String provider, int status, Bundle extras) {}
        };
        boolean requested = false;
        // Semua provider yang sedang menyala dicoba. Izin perkiraan
        // saja hanya boleh network dan passive, GPS dan fused butuh
        // izin tepat, memaksanya hanya melempar SecurityException.
        List<String> providers;
        try {
            providers = locationManager.getProviders(true);
        } catch (Exception e) {
            providers = java.util.Collections.emptyList();
        }
        for (String provider : providers) {
            boolean needsFine =
                LocationManager.GPS_PROVIDER.equals(provider)
                    || (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S
                        && LocationManager.FUSED_PROVIDER.equals(provider));
            if (needsFine && !hasFine()) {
                continue;
            }
            try {
                locationManager.requestLocationUpdates(
                    provider, 0, 0, listener, Looper.getMainLooper()
                );
                requested = true;
            } catch (SecurityException | IllegalArgumentException ignored) {
                // Lewati provider ini.
            }
        }
        if (!requested) {
            stopListening();
            Location fallback = bestLastKnown(FALLBACK_MS);
            if (fallback != null) {
                resolveWithLabel(call, fallback);
            } else {
                call.reject("Tidak ada provider lokasi yang menyala.", "NO_PROVIDER");
            }
            return;
        }
        timeoutRunnable = () -> {
            PluginCall pending = pendingCall;
            stopListening();
            if (pending == null) {
                return;
            }
            Location fallback = bestLastKnown(FALLBACK_MS);
            if (fallback != null) {
                resolveWithLabel(pending, fallback);
            } else {
                pending.reject("Lokasi tidak terbaca dalam 30 detik.", "TIMEOUT");
            }
        };
        handler.postDelayed(timeoutRunnable, TIMEOUT_MS);
    }

    private void stopListening() {
        if (timeoutRunnable != null && handler != null) {
            handler.removeCallbacks(timeoutRunnable);
        }
        timeoutRunnable = null;
        if (listener != null && locationManager != null) {
            try {
                locationManager.removeUpdates(listener);
            } catch (Exception ignored) {
                // Sudah berhenti.
            }
        }
        listener = null;
        pendingCall = null;
    }

    @Override
    protected void handleOnDestroy() {
        stopListening();
        super.handleOnDestroy();
    }

    // Nama wilayah dari Geocoder Android, di thread terpisah karena
    // panggilan sinkronnya bisa lama. Gagal berarti label kosong,
    // JS yang mencari nama lain atau menampilkan koordinat.
    private void resolveWithLabel(PluginCall call, Location location) {
        AtomicBoolean resolved = new AtomicBoolean(false);
        Runnable resolveEmpty = () -> {
            if (resolved.compareAndSet(false, true)) {
                JSObject result = new JSObject();
                result.put("latitude", location.getLatitude());
                result.put("longitude", location.getLongitude());
                result.put(
                    "accuracy", location.hasAccuracy() ? location.getAccuracy() : 0
                );
                result.put("label", "");
                call.resolve(result);
            }
        };
        if (handler != null) {
            handler.postDelayed(resolveEmpty, LABEL_TIMEOUT_MS);
        }
        new Thread(() -> {
            String label = "";
            try {
                Geocoder geocoder =
                    new Geocoder(getContext(), new Locale("id", "ID"));
                if (Geocoder.isPresent()) {
                    List<Address> addresses = geocoder.getFromLocation(
                        location.getLatitude(), location.getLongitude(), 1
                    );
                    if (addresses != null && !addresses.isEmpty()) {
                        Address address = addresses.get(0);
                        // Daerahnya dulu, misalnya Binjai Barat,
                        // baru kota. Kata Kecamatan dibuang di
                        // cleanLabel, cukup Binjai Barat.
                        label = cleanLabel(firstNonEmpty(
                            address.getSubLocality(),
                            address.getLocality(),
                            address.getSubAdminArea(),
                            address.getAdminArea()
                        ));
                    }
                }
            } catch (Exception ignored) {
                label = "";
            }
            if (resolved.compareAndSet(false, true)) {
                if (handler != null) {
                    handler.removeCallbacks(resolveEmpty);
                }
                JSObject result = new JSObject();
                result.put("latitude", location.getLatitude());
                result.put("longitude", location.getLongitude());
                result.put(
                    "accuracy", location.hasAccuracy() ? location.getAccuracy() : 0
                );
                result.put("label", label);
                call.resolve(result);
            }
        }).start();
    }

    private String cleanLabel(String value) {
        if (value == null) {
            return "";
        }
        return value
            .trim()
            .replaceFirst(
                "(?i)^(kecamatan|kelurahan|desa|kota|kabupaten|kab\\.)\\s+",
                ""
            )
            .trim();
    }

    private String firstNonEmpty(String... values) {
        for (String value : values) {
            if (value != null && !value.trim().isEmpty()) {
                return value.trim();
            }
        }
        return "";
    }
}
