package com.lifeline.app

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.location.Location
import android.location.LocationManager
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.net.Uri
import android.os.BatteryManager
import android.os.Build
import android.os.Bundle
import android.telephony.SmsManager
import android.telephony.TelephonyManager
import android.webkit.GeolocationPermissions
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.webkit.WebViewAssetLoader
import org.json.JSONObject

/**
 * LIFELINE Hardened Android Shell.
 * - Uses WebViewAssetLoader (virtual HTTPS origin, zero file:// exposure).
 * - Uses real offline satellite GPS + real battery & connectivity checks.
 * - `safe` build: zero dangerous SEND_SMS permission; opens Android's native
 *   Messages app pre-filled with ALL trusted contacts + GPS + Maps link.
 * - `autosms` build: uses SmsManager when SEND_SMS is granted.
 */
class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var assetLoader: WebViewAssetLoader
    private val permRequestCode = 7001

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView = WebView(this)
        setContentView(webView)

        val settings: WebSettings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.allowFileAccess = false
        settings.allowContentAccess = false
        settings.setGeolocationEnabled(true)
        settings.loadWithOverviewMode = true
        settings.useWideViewPort = true
        settings.builtInZoomControls = false
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW

        webView.addJavascriptInterface(LifelineNativeBridge(this), "LIFELINE_NATIVE")

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView?,
                request: WebResourceRequest?
            ): WebResourceResponse? {
                val uri = request?.url ?: return null
                return assetLoader.shouldInterceptRequest(uri)
            }

            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                val url = request?.url ?: return false
                val scheme = url.scheme ?: return false
                val host = url.host ?: ""
                // Keep bundled app assets inside WebView
                if (host == "appassets.androidplatform.net") return false

                return if (scheme == "https" || scheme == "http" || scheme == "tel" || scheme == "mailto" || scheme == "sms" || scheme == "smsto") {
                    try {
                        startActivity(Intent(Intent.ACTION_VIEW, url))
                    } catch (_: Exception) {
                    }
                    true
                } else {
                    false
                }
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onGeolocationPermissionsShowPrompt(
                origin: String?,
                callback: GeolocationPermissions.Callback?
            ) {
                callback?.invoke(origin, hasLocationPermission(), false)
            }
        }

        requestEssentialPermissions()

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) {
                    webView.goBack()
                } else {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        })

        // Serve bundled LIFELINE offline over hardened virtual HTTPS origin
        webView.loadUrl("https://appassets.androidplatform.net/assets/www/index.html")
    }

    private fun hasLocationPermission(): Boolean {
        val fine = ContextCompat.checkSelfPermission(
            this, Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        val coarse = ContextCompat.checkSelfPermission(
            this, Manifest.permission.ACCESS_COARSE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        return fine || coarse
    }

    private fun requestEssentialPermissions() {
        val perms = mutableListOf(
            Manifest.permission.ACCESS_FINE_LOCATION,
            Manifest.permission.ACCESS_COARSE_LOCATION
        )
        if (BuildConfig.AUTO_SMS_ENABLED) {
            perms.add(Manifest.permission.SEND_SMS)
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            perms.add(Manifest.permission.POST_NOTIFICATIONS)
        }
        val missing = perms.filter {
            ContextCompat.checkSelfPermission(this, it) != PackageManager.PERMISSION_GRANTED
        }
        if (missing.isNotEmpty()) {
            ActivityCompat.requestPermissions(this, missing.toTypedArray(), permRequestCode)
        }
    }

    inner class LifelineNativeBridge(private val ctx: Context) {

        @JavascriptInterface
        fun isNativeApp(): Boolean = true

        @JavascriptInterface
        fun isAutoSmsEnabled(): Boolean = BuildConfig.AUTO_SMS_ENABLED

        @JavascriptInterface
        fun getBatteryPercent(): Int {
            val intent = ctx.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
            if (intent != null) {
                val level = intent.getIntExtra(BatteryManager.EXTRA_LEVEL, -1)
                val scale = intent.getIntExtra(BatteryManager.EXTRA_SCALE, 100)
                if (level >= 0 && scale > 0) {
                    return (level * 100) / scale
                }
            }
            return -1
        }

        @JavascriptInterface
        fun getConnectivityStatus(): String {
            val obj = JSONObject()
            var hasInternet = false
            try {
                val cm = ctx.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
                val net = cm.activeNetwork
                val caps = cm.getNetworkCapabilities(net)
                hasInternet = caps != null &&
                    caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) &&
                    caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)
            } catch (_: Exception) {
            }

            var hasCellular = false
            try {
                val tm = ctx.getSystemService(Context.TELEPHONY_SERVICE) as TelephonyManager
                hasCellular = tm.simState == TelephonyManager.SIM_STATE_READY
            } catch (_: Exception) {
            }

            var gpsEnabled = false
            try {
                val lm = ctx.getSystemService(Context.LOCATION_SERVICE) as LocationManager
                gpsEnabled = lm.isProviderEnabled(LocationManager.GPS_PROVIDER)
            } catch (_: Exception) {
            }

            obj.put("internet", hasInternet)
            obj.put("cellular", hasCellular)
            obj.put("gpsEnabled", gpsEnabled)
            return obj.toString()
        }

        @SuppressLint("MissingPermission")
        @JavascriptInterface
        fun getLastKnownLocation(): String {
            val obj = JSONObject()
            if (!hasLocationPermission()) {
                obj.put("ok", false)
                obj.put("error", "Location permission not granted.")
                return obj.toString()
            }
            return try {
                val lm = ctx.getSystemService(Context.LOCATION_SERVICE) as LocationManager
                val candidates = listOfNotNull(
                    lm.getLastKnownLocation(LocationManager.GPS_PROVIDER),
                    lm.getLastKnownLocation(LocationManager.NETWORK_PROVIDER),
                    lm.getLastKnownLocation(LocationManager.PASSIVE_PROVIDER)
                )
                // Prefer freshest fix; if within 2 minutes of each other, prefer better accuracy
                val best = candidates.maxWithOrNull { a, b ->
                    val timeDiff = a.time - b.time
                    if (kotlin.math.abs(timeDiff) > 120_000L) {
                        timeDiff.compareTo(0L)
                    } else {
                        b.accuracy.compareTo(a.accuracy)
                    }
                }
                if (best != null) {
                    obj.put("ok", true)
                    obj.put("lat", best.latitude)
                    obj.put("lng", best.longitude)
                    obj.put("accuracy", best.accuracy.toDouble())
                    obj.put("provider", best.provider ?: "gps")
                    obj.put("time", best.time)
                } else {
                    obj.put("ok", false)
                    obj.put("error", "No GPS fix yet — requesting active satellite fix.")
                }
                obj.toString()
            } catch (e: Exception) {
                obj.put("ok", false)
                obj.put("error", e.message ?: "GPS error")
                obj.toString()
            }
        }

        @SuppressLint("MissingPermission")
        @JavascriptInterface
        fun requestFreshGpsFix(): Boolean {
            if (!hasLocationPermission()) return false
            return try {
                val lm = ctx.getSystemService(Context.LOCATION_SERVICE) as LocationManager
                val listener = object : android.location.LocationListener {
                    override fun onLocationChanged(location: Location) {
                        try { lm.removeUpdates(this) } catch (_: Exception) {}
                        val payload = JSONObject()
                            .put("lat", location.latitude)
                            .put("lng", location.longitude)
                            .put("accuracy", location.accuracy.toDouble())
                            .put("provider", location.provider ?: "gps")
                            .toString()
                        runOnUiThread {
                            webView.evaluateJavascript(
                                "if (window.LIFELINE_ON_GPS_FIX) window.LIFELINE_ON_GPS_FIX($payload);",
                                null
                            )
                        }
                    }
                    override fun onProviderEnabled(provider: String) {}
                    override fun onProviderDisabled(provider: String) {}
                    @Deprecated("Deprecated in Java")
                    override fun onStatusChanged(provider: String?, status: Int, extras: Bundle?) {}
                }
                runOnUiThread {
                    if (lm.isProviderEnabled(LocationManager.GPS_PROVIDER)) {
                        lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 0L, 0f, listener, android.os.Looper.getMainLooper())
                    } else if (lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER)) {
                        lm.requestLocationUpdates(LocationManager.NETWORK_PROVIDER, 0L, 0f, listener, android.os.Looper.getMainLooper())
                    }
                }
                true
            } catch (_: Exception) {
                false
            }
        }

        @JavascriptInterface
        fun sendSms(phone: String, message: String): String {
            val cleanPhone = phone.replace(Regex("[^+0-9]"), "")
            if (cleanPhone.isEmpty()) return "invalid_phone"

            if (BuildConfig.AUTO_SMS_ENABLED &&
                ContextCompat.checkSelfPermission(ctx, Manifest.permission.SEND_SMS) == PackageManager.PERMISSION_GRANTED
            ) {
                return try {
                    val smsManager: SmsManager = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                        ctx.getSystemService(SmsManager::class.java)
                    } else {
                        @Suppress("DEPRECATION")
                        SmsManager.getDefault()
                    }
                    val parts = smsManager.divideMessage(message)
                    smsManager.sendMultipartTextMessage(cleanPhone, null, parts, null, null)
                    "sent"
                } catch (_: Exception) {
                    openSmsComposer(cleanPhone, message)
                }
            }
            return openSmsComposer(cleanPhone, message)
        }

        @JavascriptInterface
        fun openMultiContactSms(phonesCsv: String, message: String): String {
            val sep = if (Build.MANUFACTURER.equals("samsung", ignoreCase = true)) ";" else ","
            val cleaned = phonesCsv
                .split(",", ";")
                .map { it.replace(Regex("[^+0-9]"), "") }
                .filter { it.length >= 7 }
                .distinct()
                .joinToString(sep)
            if (cleaned.isEmpty()) return "invalid_phone"
            return openSmsComposer(cleaned, message)
        }

        private fun openSmsComposer(recipients: String, message: String): String {
            val attempts = listOf(
                Intent(Intent.ACTION_SENDTO, Uri.parse("smsto:$recipients")).apply {
                    putExtra("sms_body", message)
                    putExtra("address", recipients)
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                },
                Intent(Intent.ACTION_SENDTO, Uri.parse("sms:$recipients")).apply {
                    putExtra("sms_body", message)
                    putExtra("address", recipients)
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                },
                Intent(Intent.ACTION_VIEW, Uri.parse("smsto:$recipients")).apply {
                    putExtra("sms_body", message)
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
            )
            for (intent in attempts) {
                try {
                    ctx.startActivity(intent)
                    return "composer_opened"
                } catch (_: Exception) {
                }
            }
            return "no_sms_app"
        }

        @JavascriptInterface
        fun startJourneyService(label: String): Boolean {
            return try {
                val intent = Intent(ctx, LifelineJourneyService::class.java).apply {
                    putExtra(LifelineJourneyService.EXTRA_LABEL, label)
                }
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    ctx.startForegroundService(intent)
                } else {
                    ctx.startService(intent)
                }
                true
            } catch (_: Exception) {
                false
            }
        }

        @JavascriptInterface
        fun stopJourneyService(): Boolean {
            return try {
                ctx.stopService(Intent(ctx, LifelineJourneyService::class.java))
                true
            } catch (_: Exception) {
                false
            }
        }

        @JavascriptInterface
        fun syncTrustedContacts(contactsJson: String, userName: String): Boolean {
            return try {
                ctx.getSharedPreferences(LifelineJourneyService.PREFS_NAME, Context.MODE_PRIVATE)
                    .edit()
                    .putString(LifelineJourneyService.KEY_CONTACTS_JSON, contactsJson)
                    .putString(LifelineJourneyService.KEY_USER_NAME, userName)
                    .apply()
                true
            } catch (_: Exception) {
                false
            }
        }
    }
}
