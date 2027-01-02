plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.lifeline.app"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.lifeline.app"
        minSdk = 24
        targetSdk = 34
        versionCode = 4
        versionName = "1.3.0"
    }

    flavorDimensions += "smsMode"
    productFlavors {
        // Recommended: Play Protect friendly, NO dangerous SEND_SMS permission.
        // Uses offline GPS + native pre-filled SMS composer to ALL trusted contacts.
        create("safe") {
            dimension = "smsMode"
            applicationIdSuffix = ".safe"
            resValue("string", "app_name", "LIFELINE")
            buildConfigField("boolean", "AUTO_SMS_ENABLED", "false")
        }
        // Optional research/demo build: includes SEND_SMS for automatic background SMS.
        // Note: Google Play Protect may warn/block sideloaded APKs declaring SEND_SMS.
        create("autosms") {
            dimension = "smsMode"
            applicationIdSuffix = ".autosms"
            resValue("string", "app_name", "LIFELINE AutoSMS")
            buildConfigField("boolean", "AUTO_SMS_ENABLED", "true")
        }
    }

    signingConfigs {
        create("release") {
            val keystorePath = System.getenv("LIFELINE_KEYSTORE_PATH")
            if (!keystorePath.isNullOrBlank()) {
                storeFile = file(keystorePath)
                storePassword = System.getenv("LIFELINE_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("LIFELINE_KEY_ALIAS")
                keyPassword = System.getenv("LIFELINE_KEY_PASSWORD")
            }
        }
    }

    buildFeatures {
        buildConfig = true
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            val keystorePath = System.getenv("LIFELINE_KEYSTORE_PATH")
            if (!keystorePath.isNullOrBlank()) {
                signingConfig = signingConfigs.getByName("release")
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.webkit:webkit:1.11.0")
}
