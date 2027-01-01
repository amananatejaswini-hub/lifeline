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
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import org.json.JSONObject

/**
 * LIFELINE Android App Shell.
 * Bundles the offline HTML/CSS/JS platform inside assets/www/ and exposes
 * real native hardware hooks (GPS, Battery, Connectivity, Cellular SMS,
 * and Foreground Journey Service) via `window.LIFELINE_NATIVE`.
 */
class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private val permRequestCode = 7001

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        webView = WebView(this)
        setContentView(webView)

        val settings: WebSettings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.allowFileAccess = true
        settings.allowContentAccess = true
        settings.setGeolocationEnabled(true)
        settings.loadWithOverviewMode = true
        settings.useWideViewPort = true
        settings.builtInZoomControls = false

        webView.addJavascriptInterface(LifelineNativeBridge(this), "LIFELINE_NATIVE")

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                val url = request?.url ?: return false
                val scheme = url.scheme ?: return false
                return if (scheme == "http" || scheme == "https" || scheme == "tel" || scheme == "mailto" || scheme == "sms") {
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

        // Open LIFELINE offline bundle immediately (zero internet required)
        webView.loadUrl("file:///android_asset/www/index.html")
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
            Manifest.permission.ACCESS_COARSE_LOCATION,
            Manifest.permission.SEND_SMS
        )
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
                hasInternet = caps != null && caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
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
                val gpsLoc: Location? = lm.getLastKnownLocation(LocationManager.GPS_PROVIDER)
                val netLoc: Location? = lm.getLastKnownLocation(LocationManager.NETWORK_PROVIDER)
                val best = gpsLoc ?: netLoc
                if (best != null) {
                    obj.put("ok", true)
                    obj.put("lat", best.latitude)
                    obj.put("lng", best.longitude)
                    obj.put("accuracy", best.accuracy.toDouble())
                    obj.put("provider", best.provider ?: "unknown")
                    obj.put("time", best.time)
                } else {
                    obj.put("ok", false)
                    obj.put("error", "No cached GPS fix yet — step outdoors briefly.")
                }
                obj.toString()
            } catch (e: Exception) {
                obj.put("ok", false)
                obj.put("error", e.message ?: "GPS error")
                obj.toString()
            }
        }

        @JavascriptInterface
        fun sendSms(phone: String, message: String): String {
            val cleanPhone = phone.replace(Regex("[^+0-9]"), "")
            if (cleanPhone.isEmpty()) return "invalid_phone"

            val hasSmsPerm = ContextCompat.checkSelfPermission(
                ctx, Manifest.permission.SEND_SMS
            ) == PackageManager.PERMISSION_GRANTED

            if (hasSmsPerm) {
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

        private fun openSmsComposer(phone: String, message: String): String {
            return try {
                val intent = Intent(Intent.ACTION_SENDTO, Uri.parse("smsto:$phone")).apply {
                    putExtra("sms_body", message)
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                ctx.startActivity(intent)
                "composer_opened"
            } catch (_: Exception) {
                "failed"
            }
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
