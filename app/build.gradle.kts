plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Единый источник правды: корневой index.html
val gameSource = rootProject.layout.projectDirectory.file("index.html")
val generatedAssets = layout.buildDirectory.dir("generated/kolobok/assets")

val syncGameAssets by tasks.registering(Copy::class) {
    description = "Кладёт корневой index.html в assets APK"
    from(gameSource)
    from(rootProject.layout.projectDirectory.file("game3d.js"))
    into(generatedAssets)
    doFirst {
        check(gameSource.asFile.exists()) {
            "Не найден ${gameSource.asFile.path} — собирать нечего."
        }
        check(rootProject.file("game3d.js").exists()) {
            "Не найден game3d.js — движок 3D не будет включён в APK."
        }
    }
}

android {
    namespace = "com.kolobok.game"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.kolobok.game"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"
    }

    sourceSets.getByName("main") {
        assets.srcDir(generatedAssets)
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

// Копирование строго ДО слияния assets, без привязки к внутренним классам AGP
tasks.configureEach {
    if (name == "preBuild" || (name.startsWith("merge") && name.endsWith("Assets"))) {
        dependsOn(syncGameAssets)
    }
}

dependencies {
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.core:core-ktx:1.13.1")
}
