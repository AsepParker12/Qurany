package com.qurany.app;

import android.content.Context;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.view.Surface;
import android.view.WindowManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Kompas native untuk kiblat.
 *
 * DeviceOrientation di WebView MIUI lama kebacanya, kadang beberapa
 * detik baru bergerak. Sensor Android langsung jauh lebih cepat:
 * rotation vector bila ada, kalau tidak gabungan accelerometer dan
 * magnetometer. Heading dikirim ke JS tiap sensor berubah, JS yang
 * menghaluskan tampilannya.
 */
@CapacitorPlugin(name = "Compass")
public class CompassPlugin extends Plugin implements SensorEventListener {

    private SensorManager sensorManager;
    private Sensor rotationVector;
    private Sensor accelerometer;
    private Sensor magnetometer;
    private boolean listening = false;

    private final float[] rotationMatrix = new float[9];
    private final float[] remappedMatrix = new float[9];
    private final float[] orientation = new float[3];
    private float[] gravityValues;
    private float[] magneticValues;
    private int lastAccuracy = SensorManager.SENSOR_STATUS_UNRELIABLE;

    @Override
    public void load() {
        sensorManager =
            (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
        if (sensorManager != null) {
            rotationVector = sensorManager.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
            accelerometer = sensorManager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
            magnetometer = sensorManager.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD);
        }
    }

    private boolean hasCompass() {
        return sensorManager != null
            && (rotationVector != null || (accelerometer != null && magnetometer != null));
    }

    @PluginMethod
    public void start(PluginCall call) {
        JSObject result = new JSObject();
        result.put("available", hasCompass());
        if (!hasCompass()) {
            call.resolve(result);
            return;
        }
        if (!listening) {
            // SENSOR_DELAY_GAME sekitar 50 kali per detik, heading
            // pertama datang hampir seketika sesudah menu dibuka.
            if (rotationVector != null) {
                sensorManager.registerListener(
                    this, rotationVector, SensorManager.SENSOR_DELAY_GAME
                );
            } else {
                sensorManager.registerListener(
                    this, accelerometer, SensorManager.SENSOR_DELAY_GAME
                );
                sensorManager.registerListener(
                    this, magnetometer, SensorManager.SENSOR_DELAY_GAME
                );
            }
            listening = true;
        }
        call.resolve(result);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        stopListening();
        call.resolve();
    }

    private void stopListening() {
        if (listening && sensorManager != null) {
            sensorManager.unregisterListener(this);
        }
        listening = false;
        gravityValues = null;
        magneticValues = null;
    }

    @Override
    protected void handleOnPause() {
        stopListening();
        super.handleOnPause();
    }

    @Override
    protected void handleOnDestroy() {
        stopListening();
        super.handleOnDestroy();
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) {
        lastAccuracy = accuracy;
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        boolean ready = false;
        if (event.sensor.getType() == Sensor.TYPE_ROTATION_VECTOR) {
            SensorManager.getRotationMatrixFromVector(rotationMatrix, event.values);
            ready = true;
            if (event.values.length >= 5 && event.values[4] >= 0) {
                // Perkiraan akurasi radian dari rotation vector.
                lastAccuracy = event.values[4] < 0.1f
                    ? SensorManager.SENSOR_STATUS_ACCURACY_HIGH
                    : event.values[4] < 0.3f
                        ? SensorManager.SENSOR_STATUS_ACCURACY_MEDIUM
                        : SensorManager.SENSOR_STATUS_ACCURACY_LOW;
            }
        } else if (event.sensor.getType() == Sensor.TYPE_ACCELEROMETER) {
            gravityValues = lowPass(event.values, gravityValues);
            ready = magneticValues != null;
            if (ready) {
                ready = SensorManager.getRotationMatrix(
                    rotationMatrix, null, gravityValues, magneticValues
                );
            }
        } else if (event.sensor.getType() == Sensor.TYPE_MAGNETIC_FIELD) {
            magneticValues = lowPass(event.values, magneticValues);
            ready = gravityValues != null;
            if (ready) {
                ready = SensorManager.getRotationMatrix(
                    rotationMatrix, null, gravityValues, magneticValues
                );
            }
        }
        if (!ready) {
            return;
        }

        // Sesuaikan sumbu dengan rotasi layar, supaya heading tetap
        // benar walau HP diputar miring.
        int rotation = Surface.ROTATION_0;
        WindowManager windowManager =
            (WindowManager) getContext().getSystemService(Context.WINDOW_SERVICE);
        if (windowManager != null) {
            rotation = windowManager.getDefaultDisplay().getRotation();
        }
        int axisX = SensorManager.AXIS_X;
        int axisY = SensorManager.AXIS_Y;
        if (rotation == Surface.ROTATION_90) {
            axisX = SensorManager.AXIS_Y;
            axisY = SensorManager.AXIS_MINUS_X;
        } else if (rotation == Surface.ROTATION_180) {
            axisX = SensorManager.AXIS_MINUS_X;
            axisY = SensorManager.AXIS_MINUS_Y;
        } else if (rotation == Surface.ROTATION_270) {
            axisX = SensorManager.AXIS_MINUS_Y;
            axisY = SensorManager.AXIS_X;
        }
        if (!SensorManager.remapCoordinateSystem(rotationMatrix, axisX, axisY, remappedMatrix)) {
            return;
        }
        SensorManager.getOrientation(remappedMatrix, orientation);
        double heading = Math.toDegrees(orientation[0]);
        if (heading < 0) {
            heading += 360;
        }
        JSObject data = new JSObject();
        data.put("heading", heading);
        data.put("accuracy", lastAccuracy);
        notifyListeners("heading", data);
    }

    private float[] lowPass(float[] input, float[] output) {
        if (output == null) {
            return input.clone();
        }
        for (int i = 0; i < input.length && i < output.length; i++) {
            output[i] = output[i] + 0.25f * (input[i] - output[i]);
        }
        return output;
    }
}
