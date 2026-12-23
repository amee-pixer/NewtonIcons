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

This repository is private, so first give Xcode a GitHub account that can read it: Xcode >
Settings > Source Control > add a GitHub account with a personal access token (scopes `repo`,
`admin:public_key`, `user`).

Then: File > Add Package Dependencies, paste this repository's URL, and add the `NewtonIcons`
product to the app target.

```swift
import NewtonIcons

NewtonIconView(.archive)
NewtonIconView(.mailDot, size: 32).foregroundStyle(.blue)
Label { Text("Archive") } icon: { Image(newtonIcon: .archive) }
```

## Android

The Android library (`newton-icons/`) is generated and builds, but it is **not distributed yet**.
This repository is private, and JitPack only builds public repositories for free, so there is
no dependency line an app can use today.

Ways to distribute it later:

- **GitHub Packages**: publish on each tag; apps add a normal dependency plus a GitHub token
  with `read:packages`.
- **JitPack**: needs a paid plan while the repository is private, or the repository made public.
  `jitpack.yml` and the Maven publication in `newton-icons/build.gradle.kts` are already in place.

Once an app has the library, usage is:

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

Designers do not import the SVGs themselves. The icons are components in the **NewtonIcons** Figma
file, published as a team library: in any Figma file, open Assets > Libraries and switch on
NewtonIcons. When icons change here, that file is updated from `svg/` and republished.

## Check a change locally

```bash
xcodebuild test -scheme NewtonIcons -destination 'platform=iOS Simulator,id=<simulator id>'
./gradlew :newton-icons:assembleRelease
```

`swift build` does not work here: the package is iOS-only and command-line SwiftPM does not
compile asset catalogs.
