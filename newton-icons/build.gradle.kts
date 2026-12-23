import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    id("com.android.library")
    id("org.jetbrains.kotlin.android")
    id("maven-publish")
}

android {
    namespace = "io.pixer.newtonicons"
    compileSdk = 36
    resourcePrefix = "newton_ic_"

    defaultConfig {
        minSdk = 21
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    publishing {
        singleVariant("release") {
            withSourcesJar()
        }
    }
}

kotlin {
    compilerOptions {
        jvmTarget.set(JvmTarget.JVM_17)
    }
}

// JitPack builds this publication from a git tag.
publishing {
    publications {
        register<MavenPublication>("release") {
            artifactId = "newton-icons"
            afterEvaluate {
                from(components["release"])
            }
        }
    }
}
