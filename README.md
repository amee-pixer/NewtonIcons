# NewtonIcons

One icon set for native iOS (SwiftUI) and Android apps. The SVGs in `icons/` are the only
source; everything else is generated from them and committed.

## Add or change an icon

1. Put the SVG in `icons/`. Either kind works:
   - an SF Symbol template exported from the SF Symbols app (e.g. `newton.mail.dot.svg`). iOS
     gets it as a custom symbol with all its weights; Android gets its Regular drawing. The
     leading `newton.` is dropped from the code name: `.mailDot` / `NewtonIcon.MailDot`.
   - a plain SVG (lowercase name, e.g. `arrow-left.svg`). Plain paths only: Android vector
     drawables have no masks, filters or text.
2. Run `npm install` once, then `npm run generate`.
3. Commit `icons/` together with the generated files, then tag a release:

```bash
git tag 1.1.0 && git push origin main 1.1.0
```

An SVG with one colour becomes a tintable template icon. One with several colours is kept as
drawn; the generator lists those when it runs.

Versioning: new icons are a minor release, redrawn artwork a patch, a renamed or removed icon a
major one (it breaks the apps at compile time).

## iOS

Xcode: File > Add Package Dependencies, then this repository's URL.

```swift
import NewtonIcons

NewtonIconView(.home)
NewtonIconView(.arrowLeft, size: 32).foregroundStyle(.blue)
Label { Text("Home") } icon: { Image(newtonIcon: .home) }
```

## Android

`settings.gradle.kts`:

```kotlin
dependencyResolutionManagement {
    repositories {
        maven { url = uri("https://jitpack.io") }
    }
}
```

App `build.gradle.kts` (replace `<github-user>`):

```kotlin
implementation("com.github.<github-user>:NewtonIcons:1.0.0")
```

```kotlin
import io.pixer.newtonicons.NewtonIcon

val icon = NewtonIcon.Home
Icon(
    painter = painterResource(icon.resId),
    contentDescription = null,
    tint = if (icon.isTemplate) LocalContentColor.current else Color.Unspecified,
)
```

`resId` is a normal drawable, so it also works in XML views (`setImageResource`).

## Check a change locally

```bash
xcodebuild test -scheme NewtonIcons -destination 'platform=iOS Simulator,id=<simulator id>'
./gradlew :newton-icons:assembleRelease
```

`swift build` does not work here: the package is iOS-only and command-line SwiftPM does not
compile asset catalogs.
