plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}
android {
    namespace = "lk.nakath.app"
    compileSdk = 34
    defaultConfig {
        applicationId = "lk.nakath.app"
        minSdk = 24
        targetSdk = 34
        val run = (System.getenv("GITHUB_RUN_NUMBER") ?: "1").toInt()
        versionCode = run
        versionName = "1.0.$run"
    }
    signingConfigs {
        create("release") {
            storeFile = file("nakath.jks")
            storePassword = "nakath123"
            keyAlias = "nakath"
            keyPassword = "nakath123"
        }
    }
    buildTypes {
        getByName("release") { isMinifyEnabled = false; signingConfig = signingConfigs.getByName("release") }
        getByName("debug") { signingConfig = signingConfigs.getByName("release") }
    }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    kotlinOptions { jvmTarget = "17" }
    lint { checkReleaseBuilds = false; abortOnError = false }
}
