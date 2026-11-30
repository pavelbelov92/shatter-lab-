import AVFAudio
import UIKit
import WebKit
import XCTest
@testable import SingItHome

final class GameTests: XCTestCase {
    @MainActor
    private func gameWindow(for controller: GameViewController) -> (UIWindow, UIWindow?) {
        let scene = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first
        let window = scene.map(UIWindow.init(windowScene:)) ?? UIWindow(frame: UIScreen.main.bounds)
        let previousWindow = scene?.windows.first(where: { $0.isKeyWindow })
        window.rootViewController = controller
        window.makeKeyAndVisible()
        return (window, previousWindow)
    }

    @MainActor
    func testFirstGarageRoundSurvivesForegroundAudioInterruption() async throws {
        let controller = GameViewController(dataStore: .nonPersistent())
        let (window, previousWindow) = gameWindow(for: controller)
        defer {
            window.isHidden = true
            previousWindow?.makeKey()
        }

        let web = controller.webView
        try await wait(in: web, until: "location.search === '?nostats' && window.__sih && document.querySelector('#btnPlay')")

        let hasCapture = try await web.evaluateJavaScript("""
            window.isSecureContext && typeof navigator.mediaDevices?.getUserMedia === 'function'
            """)
        guard try XCTUnwrap(hasCapture as? Bool, "WebKit must expose its capture API") else {
            return XCTFail("The bundled game needs a secure origin with getUserMedia.")
        }
        let vocalOK = try await web.callAsyncJavaScript("""
            const response = await fetch('audio/hooks/01-neon-mile-vocal.mp3');
            return response.ok && (await response.arrayBuffer()).byteLength > 0;
            """, arguments: [:], in: nil, contentWorld: .page)
        XCTAssertEqual(vocalOK as? Bool, true, "WebKit must deliver the bundled vocal as a successful fetch.")
        try await attachSnapshot(of: web, name: "Garage home")

        // Replace only the microphone input. The shipped decoder, playback, pitch detector and UI run normally.
        _ = try await web.evaluateJavaScript("""
            navigator.mediaDevices.getUserMedia = async () => {
                const audio = new AudioContext();
                const tone = audio.createOscillator();
                const gain = audio.createGain();
                const stream = audio.createMediaStreamDestination();
                tone.frequency.value = 261.625565; // Middle C, the end of Neon Mile.
                gain.gain.value = 0;
                tone.connect(gain).connect(stream);
                tone.start();
                await audio.resume();
                window.singTestNote = () => { gain.gain.value = 0.12; };
                return stream.stream;
            };
            document.getElementById('btnPlay').click();
            true
            """)
        NotificationCenter.default.post(
            name: AVAudioSession.interruptionNotification, object: AVAudioSession.sharedInstance(),
            userInfo: [AVAudioSessionInterruptionTypeKey: AVAudioSession.InterruptionType.began.rawValue]
        )
        try await wait(in: web, until: "window.__sih.state() === 'listen'")
        let song = try await web.evaluateJavaScript("document.getElementById('ptitle').textContent")
        XCTAssertEqual(song as? String, "Neon Mile")
        let lyric = try await web.evaluateJavaScript("document.getElementById('lyric').textContent")
        XCTAssertTrue(try XCTUnwrap(lyric as? String).lowercased().contains("neon"),
                      "The round should play the bundled vocal and backing rather than its synthesized fallback.")
        let cueIsVisible = try await web.evaluateJavaScript("""
            document.querySelector('#lyric .sing-now')?.getBoundingClientRect().height > 0
                && !document.getElementById('pstatus').textContent.trim()
            """)
        XCTAssertEqual(cueIsVisible as? Bool, true, "Show the singing cue beside the lyric.")
        _ = try await web.evaluateJavaScript("window.singTestNote(); true")
        try await wait(in: web, until: "window.__sih.state() === 'done' && !document.getElementById('pafter').hidden")
        let score = try await web.evaluateJavaScript("window.__sih.res()[0]")
        XCTAssertEqual(score as? String, "g", "The recorded first attempt should land on the target pitch.")
        let verdict = try await web.evaluateJavaScript("document.getElementById('vt').textContent")
        XCTAssertEqual(verdict as? String, "Gold")
        let manualNext = try await web.evaluateJavaScript("""
            !document.getElementById('btnNext').classList.contains('auto')
                && !document.getElementById('btnHear').hidden
            """)
        XCTAssertEqual(manualNext as? Bool, true, "On the first Gold the player chooses when to continue.")
        try await attachSnapshot(of: web, name: "First round result")
    }

    @MainActor
    func testSavedGigPosterOpensShareSheet() async throws {
        let controller = GameViewController(dataStore: .nonPersistent())
        let (window, previousWindow) = gameWindow(for: controller)
        defer { window.isHidden = true; previousWindow?.makeKey() }
        let web = controller.webView
        try await wait(in: web, until: "window.__sih && document.getElementById('btnPoster')")
        _ = try await web.evaluateJavaScript("""
            window.__sih.sum();
            Object.defineProperty(navigator, 'canShare', {value: () => false});
            document.getElementById('btnShareMore').click();
            document.getElementById('btnPoster').click();
            true
            """)
        try await wait(in: web, until: "window.__poster?.type === 'image/png'")
        let size = try await web.callAsyncJavaScript("""
            const image = new Image(), url = URL.createObjectURL(window.__poster);
            try {
                image.src = url;
                await image.decode();
                return [image.naturalWidth, image.naturalHeight];
            } finally { URL.revokeObjectURL(url); }
            """, arguments: [:], in: nil, contentWorld: .page)
        XCTAssertEqual(size as? [Int], [1080, 1920])
        let deadline = Date().addingTimeInterval(10)
        while controller.presentedViewController == nil && Date() < deadline {
            try await Task.sleep(nanoseconds: 100_000_000)
        }
        XCTAssertTrue(controller.presentedViewController is UIActivityViewController,
                      "The downloaded poster should open the iOS share sheet.")
    }

    @MainActor
    private func wait(in web: WKWebView, until expression: String) async throws {
        let deadline = Date().addingTimeInterval(30)
        repeat {
            let result = try await web.evaluateJavaScript("Boolean(" + expression + ")")
            if result as? Bool == true { return }
            try await Task.sleep(nanoseconds: 100_000_000)
        } while Date() < deadline
        let state = try await web.evaluateJavaScript("""
            [location.href, window.__sih?.state(), document.getElementById('pstatus')?.textContent,
             document.getElementById('help')?.hidden === false && document.getElementById('helpP')?.textContent].join(' | ')
            """)
        throw NSError(domain: "GameTests", code: 1, userInfo: [
            NSLocalizedDescriptionKey: "Timed out waiting for \(expression). Page state: \(state as? String ?? "unknown")"
        ])
    }

    @MainActor
    private func attachSnapshot(of web: WKWebView, name: String) async throws {
        let image = try await web.takeSnapshot(configuration: nil)
        let attachment = XCTAttachment(image: image)
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }
}
