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
2. Push it to `main` (or upload it to `icons/` on github.com). Nothing else: the
   `Generate icons` workflow runs the generator, commits the generated files and tags the next
   version. A bad SVG fails the workflow and releases nothing; GitHub emails you the reason.
3. In each app, get the new version (Xcode: File > Packages > Update to Latest Package Versions)
   and rebuild. A removed or renamed icon is a major version, which that menu will not pick up:
   raise the package's version rule in the project by hand.

To preview locally before pushing, run `npm install` once, then `npm run generate`.

An SVG with one colour becomes a tintable template icon. One with several colours is kept as
drawn; the generator lists those when it runs.

Versioning, which the workflow applies by itself: new icons are a minor release, redrawn artwork a
patch, a renamed or removed icon a major one (it breaks the apps at compile time).

## iOS

Xcode: File > Add Package Dependencies, paste this repository's URL, and add the `NewtonIcons`
product to the app target. The repository is public, so Xcode needs no GitHub account for it.

```swift
import NewtonIcons

NewtonIconView(.archive)
NewtonIconView(.mailDot, size: 32).foregroundStyle(.blue)
Label { Text("Archive") } icon: { Image(newtonIcon: .archive) }
```

## Android

The Android library (`newton-icons/`) is generated and builds. It is set up for
[JitPack](https://jitpack.io), which builds a public repository from its git tags
(`jitpack.yml`, and the Maven publication in `newton-icons/build.gradle.kts`). **No app has pulled it
through JitPack yet**, so treat the first use as the test.

```kotlin
// settings.gradle.kts
dependencyResolutionManagement {
    repositories {
        maven("https://jitpack.io")
    }
}

// app/build.gradle.kts
dependencies {
    implementation("com.github.amee-pixer:NewtonIcons:<version>") // a tag, e.g. 1.3.1
}
```

If that does not resolve, look the tag up on jitpack.io: its build log shows the exact line.

Usage:

```kotlin
import io.pixer.newtonicons.NewtonIcon

val icon = NewtonIcon.Archive
Icon(
    painter = painterResource(icon.resId),
    contentDescription = null,
    tint = if (icon.isTemplate) LocalContentColor.current else Color.Unspecified,
)
```

`resId` is a normal drawable, so it also works in XML views (`setImageResource`). An SF Symbol
source has several weights on iOS; Android gets its Regular drawing only.

## Figma and other design tools

`svg/` holds one plain SVG per icon (its Regular drawing, centred in a 24 × 24 box), generated with
everything else. Use these in design tools: the files in `icons/` are SF Symbol template sheets,
which Figma imports as the whole sheet.

Designers use the **NewtonIcons plugin** (`figma-plugin/`): a panel that lists every icon in
`svg/` with a search box. Clicking an icon inserts it into the current page as a 24 × 24 frame.

Install, once per computer, in the Figma desktop app:

1. Get the `figma-plugin` folder onto the computer (a checkout of this repository, or download
   the folder from GitHub).
2. In any design file: Plugins > Development > Import plugin from manifest, and choose
   `figma-plugin/manifest.json`.
3. Run it from Plugins > Development > NewtonIcons.

Updates: the plugin fetches the icons from this repository every time it opens, so a new or
redrawn icon appears in the panel as soon as it is released here, with nothing to reinstall. An
icon already placed in a design is a copy and does not change; insert it again to get the new
drawing.

## Icon font

`font/` holds every single-colour icon as a character in five weights, generated with everything
else: `Newton icons-Light.ttf`, `-Regular`, `-Medium`, `-Semibold` and `-Bold`. They are for
tools that take a typeface: Figma text layers, Keynote, PowerPoint.

1. Download the five files, open them and press Install. Restart the Figma desktop app.
2. Add a text layer, choose the **NewtonIcons** font and type an icon's name in lowercase with
   underscores: `mail_open`, `sun`, `trash`. The name turns into the icon. Size and colour it
   like any text, and pick its weight from the font's weight list.

The names and their character codes are in `font/codepoints.json`. A code is never reused or
changed, so a design made with an older font keeps its icons after an update.

Weights: an icon's Regular drawing is the only one the font uses, and the other weights make its
lines thinner or thicker (0.75× Light, 1.25× Medium, 1.5× Semibold, 2× Bold) with round ends and
corners. For an SF Symbol this is not the template's own Ultralight and Black drawings, so the
font's weights differ a little from what iOS draws.

For a new icon, remove the installed fonts in Font Book, then download and install them again.

## Check a change locally

```bash
xcodebuild test -scheme NewtonIcons -destination 'platform=iOS Simulator,id=<simulator id>'
./gradlew :newton-icons:assembleRelease
```

`swift build` does not work here: the package is iOS-only and command-line SwiftPM does not
compile asset catalogs.
