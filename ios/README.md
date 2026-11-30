# Sing It Home for iPhone

Open `SingItHome.xcodeproj` in Xcode. Select the **SingItHome** scheme and an iPhone simulator, then run. For a physical phone select your development team under Signing & Capabilities and select the connected iPhone as the destination. The minimum deployment target is iOS 16.

Xcode builds the shared game from `../src` and bundles the songs and fonts inside the app. The first round works offline. The app keeps game progress on the device. It requests microphone access when the player starts singing and uses the game's existing pitch detector. The microphone prompt appears the first time access is needed. WebKit starts microphone capture after permission is granted. The round resets when the app enters the background or iOS restarts its media services.

Use **Product → Test** to run the opening round with a generated note. On a physical phone, also check the speaker and headphones, sing the last word, and listen for the band coming back in time. Test the microphone permission and returning to the app after a call.

The checked-in Xcode project opens directly. After changing the structure in `project.yml`, run `xcodegen generate --spec ios/project.yml` from the repository root.
