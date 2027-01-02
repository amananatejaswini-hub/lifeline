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
import android.net.Uri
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
 * Persistent Foreground Service keeping offline satellite GPS tracking alive
 * WITHOUT mobile internet.
 *
 * - In `autosms` flavor (when SEND_SMS is granted): automatically sends offline
 *   cellular SMS with last known GPS coordinates to ALL trusted contacts at
 *   10% and 5% battery thresholds.
 * - In `safe` flavor (Play Protect friendly, zero SEND_SMS permission): posts
 *   a high-priority notification with a one-tap "Send GPS SMS" button that
 *   opens Android's native Messages app pre-filled for ALL trusted contacts.
 */
class LifelineJourneyService : Service() {

    companion object {
        const val CHANNEL_ID = "lifeline_journey_channel"
        const val ALERT_CHANNEL_ID = "lifeline_alert_channel"
        const val NOTIF_ID = 1001
        const val ALERT_NOTIF_ID = 1002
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
                handleBatteryAlert("CRITICAL BATTERY ($pct%) — Final Location Attempt", pct)
            } else if (pct <= 10 && !sent10PctAlert) {
                sent10PctAlert = true
                handleBatteryAlert("LOW BATTERY ($pct%) — Location Update", pct)
            }
        }
    }

    override fun onCreate() {
        super.onCreate()
        createChannels()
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
            locationManager?.getLastKnownLocation(LocationManager.GPS_PROVIDER)?.let { saveLastLocation(it) }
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

    private fun getSavedPhones(): List<String> {
        val prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val raw = prefs.getString(KEY_CONTACTS_JSON, "[]") ?: "[]"
        val realList = mutableListOf<String>()
        val allList = mutableListOf<String>()
        try {
            val arr = JSONArray(raw)
            for (i in 0 until arr.length()) {
                val obj = arr.getJSONObject(i)
                val phone = obj.optString("phone", "").replace(Regex("[^+0-9]"), "")
                if (phone.length >= 7) {
                    allList.add(phone)
                    if (!obj.optBoolean("isSampleData", false)) realList.add(phone)
                }
            }
        } catch (_: Exception) {
        }
        return if (realList.isNotEmpty()) realList.distinct() else allList.distinct()
    }

    private fun buildAlertMessage(statusText: String, batteryPct: Int): String {
        val prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val userName = prefs.getString(KEY_USER_NAME, "Registered User") ?: "Registered User"
        val lat = prefs.getString(KEY_LAST_LAT, null)
        val lng = prefs.getString(KEY_LAST_LNG, null)
        val time = prefs.getString(KEY_LAST_TIME, "Unknown") ?: "Unknown"

        return buildString {
            appendLine("LIFELINE SAFETY ALERT")
            appendLine("User: $userName")
            appendLine("Status: $statusText")
            appendLine("Battery: $batteryPct%")
            if (lat != null && lng != null) {
                appendLine("Last Known Location:")
                appendLine("Latitude: $lat")
                appendLine("Longitude: $lng")
                appendLine("Updated: $time")
                appendLine("Please check on the user.")
                append("Map: https://www.google.com/maps?q=$lat,$lng")
            } else {
                appendLine("GPS fix unavailable — please check on the user immediately.")
            }
        }
    }

    private fun handleBatteryAlert(statusText: String, batteryPct: Int) {
        val phones = getSavedPhones()
        val message = buildAlertMessage(statusText, batteryPct)

        // If built with `autosms` flavor and SEND_SMS granted, send automatically
        val hasSms = BuildConfig.AUTO_SMS_ENABLED &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.SEND_SMS) == PackageManager.PERMISSION_GRANTED

        if (hasSms && phones.isNotEmpty()) {
            try {
                val smsManager: SmsManager = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    getSystemService(SmsManager::class.java)
                } else {
                    @Suppress("DEPRECATION")
                    SmsManager.getDefault()
                }
                val parts = smsManager.divideMessage(message)
                phones.forEach { phone ->
                    smsManager.sendMultipartTextMessage(phone, null, parts, null, null)
                }
            } catch (_: Exception) {
                postOneTapSmsAlert(statusText, phones, message)
            }
            return
        }

        // Safe mode: high-priority notification with one-tap offline SMS to ALL trusted contacts
        postOneTapSmsAlert(statusText, phones, message)
    }

    private fun postOneTapSmsAlert(title: String, phones: List<String>, message: String) {
        val sep = if (Build.MANUFACTURER.equals("samsung", ignoreCase = true)) ";" else ","
        val recipients = phones.joinToString(sep)
        val smsIntent = Intent(Intent.ACTION_SENDTO, Uri.parse("smsto:$recipients")).apply {
            putExtra("sms_body", message)
            putExtra("address", recipients)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        val smsPending = PendingIntent.getActivity(
            this,
            2,
            smsIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val alertNotif = NotificationCompat.Builder(this, ALERT_CHANNEL_ID)
            .setContentTitle(title)
            .setContentText("Tap to send offline GPS SMS to your trusted contact(s).")
            .setSmallIcon(R.drawable.ic_lifeline)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setContentIntent(smsPending)
            .addAction(R.drawable.ic_lifeline, "Send GPS SMS", smsPending)
            .setAutoCancel(true)
            .build()

        getSystemService(NotificationManager::class.java)?.notify(ALERT_NOTIF_ID, alertNotif)
    }

    private fun createChannels() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val nm = getSystemService(NotificationManager::class.java) ?: return
            nm.createNotificationChannel(
                NotificationChannel(
                    CHANNEL_ID,
                    getString(R.string.notif_channel_name),
                    NotificationManager.IMPORTANCE_LOW
                ).apply {
                    description = getString(R.string.notif_channel_desc)
                }
            )
            nm.createNotificationChannel(
                NotificationChannel(
                    ALERT_CHANNEL_ID,
                    getString(R.string.alert_channel_name),
                    NotificationManager.IMPORTANCE_HIGH
                ).apply {
                    description = getString(R.string.alert_channel_desc)
                }
            )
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
