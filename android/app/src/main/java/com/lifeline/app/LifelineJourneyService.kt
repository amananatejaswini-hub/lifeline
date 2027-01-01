package com.lifeline.app

import android.Manifest
import android.annotation.SuppressLint
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.content.pm.ServiceInfo
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.os.BatteryManager
import android.os.Build
import android.os.Bundle
import android.os.IBinder
import android.os.Looper
import android.telephony.SmsManager
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import org.json.JSONArray
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Persistent Foreground Service keeping safe-journey GPS tracking alive
 * WITHOUT mobile internet, and automatically sending offline cellular SMS
 * with the last known GPS coordinates to ALL trusted contacts when battery
 * drops to the configured low (10%) or critical (5%) thresholds.
 */
class LifelineJourneyService : Service() {

    companion object {
        const val CHANNEL_ID = "lifeline_journey_channel"
        const val NOTIF_ID = 1001
        const val EXTRA_LABEL = "extra_label"
        const val PREFS_NAME = "lifeline_ws_prefs"
        const val KEY_CONTACTS_JSON = "trusted_contacts_json"
        const val KEY_USER_NAME = "user_name"
        const val KEY_LAST_LAT = "last_lat"
        const val KEY_LAST_LNG = "last_lng"
        const val KEY_LAST_TIME = "last_time"
    }

    private var journeyLabel: String = "Safe journey monitoring active"
    private var lastNotifiedPct: Int = -1
    private var sent10PctAlert = false
    private var sent5PctAlert = false
    private var locationManager: LocationManager? = null

    private val gpsListener = object : LocationListener {
        override fun onLocationChanged(location: Location) {
            saveLastLocation(location)
        }
        override fun onProviderEnabled(provider: String) {}
        override fun onProviderDisabled(provider: String) {}
        @Deprecated("Deprecated in Java")
        override fun onStatusChanged(provider: String?, status: Int, extras: Bundle?) {}
    }

    private val batteryReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent == null) return
            val level = intent.getIntExtra(BatteryManager.EXTRA_LEVEL, -1)
            val scale = intent.getIntExtra(BatteryManager.EXTRA_SCALE, 100)
            if (level < 0 || scale <= 0) return
            val pct = (level * 100) / scale

            if (pct != lastNotifiedPct && (pct <= 20 || lastNotifiedPct == -1 || pct % 10 == 0)) {
                lastNotifiedPct = pct
                updateNotification("$journeyLabel · Battery: $pct%")
            }

            if (pct <= 5 && !sent5PctAlert) {
                sent5PctAlert = true
                sendOfflineSmsToAllContacts("CRITICAL BATTERY ($pct%) — Final Location Attempt", pct)
            } else if (pct <= 10 && !sent10PctAlert) {
                sent10PctAlert = true
                sendOfflineSmsToAllContacts("LOW BATTERY ($pct%) — Location Update", pct)
            }
        }
    }

    override fun onCreate() {
        super.onCreate()
        createChannel()
        registerReceiver(batteryReceiver, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
        startOfflineGpsUpdates()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        intent?.getStringExtra(EXTRA_LABEL)?.let {
            if (it.isNotBlank()) journeyLabel = it
        }
        val notification = buildNotification(journeyLabel)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(NOTIF_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION)
        } else {
            startForeground(NOTIF_ID, notification)
        }
        return START_STICKY
    }

    override fun onDestroy() {
        try {
            unregisterReceiver(batteryReceiver)
        } catch (_: Exception) {
        }
        try {
            locationManager?.removeUpdates(gpsListener)
        } catch (_: Exception) {
        }
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    @SuppressLint("MissingPermission")
    private fun startOfflineGpsUpdates() {
        val fine = ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
        if (!fine) return
        try {
            locationManager = getSystemService(Context.LOCATION_SERVICE) as LocationManager
            // Seed immediately from cached GPS fix if available
            locationManager?.getLastKnownLocation(LocationManager.GPS_PROVIDER)?.let { saveLastLocation(it) }
            // Periodically receive satellite GPS fixes (works with ZERO internet!)
            locationManager?.requestLocationUpdates(
                LocationManager.GPS_PROVIDER,
                30_000L,
                15f,
                gpsListener,
                Looper.getMainLooper()
            )
        } catch (_: Exception) {
        }
    }

    private fun saveLastLocation(loc: Location) {
        val fmt = SimpleDateFormat("hh:mm a", Locale.getDefault()).format(Date(loc.time))
        getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit()
            .putString(KEY_LAST_LAT, String.format(Locale.US, "%.5f", loc.latitude))
            .putString(KEY_LAST_LNG, String.format(Locale.US, "%.5f", loc.longitude))
            .putString(KEY_LAST_TIME, fmt)
            .apply()
    }

    private fun sendOfflineSmsToAllContacts(statusText: String, batteryPct: Int) {
        val hasSms = ContextCompat.checkSelfPermission(this, Manifest.permission.SEND_SMS) == PackageManager.PERMISSION_GRANTED
        if (!hasSms) return

        val prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val raw = prefs.getString(KEY_CONTACTS_JSON, "[]") ?: "[]"
        val userName = prefs.getString(KEY_USER_NAME, "Registered User") ?: "Registered User"
        val lat = prefs.getString(KEY_LAST_LAT, null) ?: return
        val lng = prefs.getString(KEY_LAST_LNG, null) ?: return
        val time = prefs.getString(KEY_LAST_TIME, "Unknown") ?: "Unknown"

        val message = buildString {
            appendLine("LIFELINE SAFETY ALERT")
            appendLine("User: $userName")
            appendLine("Status: $statusText")
            appendLine("Battery: $batteryPct%")
            appendLine("Last Known Location:")
            appendLine("Latitude: $lat")
            appendLine("Longitude: $lng")
            appendLine("Updated: $time")
            appendLine("Please check on the user.")
            append("Map: https://www.google.com/maps?q=$lat,$lng")
        }

        val smsManager: SmsManager = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            getSystemService(SmsManager::class.java)
        } else {
            @Suppress("DEPRECATION")
            SmsManager.getDefault()
        }

        try {
            val arr = JSONArray(raw)
            val parts = smsManager.divideMessage(message)
            for (i in 0 until arr.length()) {
                val phone = arr.getJSONObject(i).optString("phone", "").replace(Regex("[^+0-9]"), "")
                if (phone.length >= 7) {
                    smsManager.sendMultipartTextMessage(phone, null, parts, null, null)
                }
            }
        } catch (_: Exception) {
        }
    }

    private fun createChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                getString(R.string.notif_channel_name),
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = getString(R.string.notif_channel_desc)
            }
            getSystemService(NotificationManager::class.java)?.createNotificationChannel(channel)
        }
    }

    private fun buildNotification(text: String): Notification {
        val openIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_SINGLE_TOP
        }
        val pending = PendingIntent.getActivity(
            this, 0, openIntent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("LIFELINE Safe Journey (Offline GPS)")
            .setContentText(text)
            .setSmallIcon(R.drawable.ic_lifeline)
            .setContentIntent(pending)
            .setOngoing(true)
            .build()
    }

    private fun updateNotification(text: String) {
        getSystemService(NotificationManager::class.java)?.notify(NOTIF_ID, buildNotification(text))
    }
}
