import AVFAudio
import OSLog
import UIKit

@MainActor
final class GameAudio: NSObject {
    private let session = AVAudioSession.sharedInstance()
    private let log = Logger(subsystem: "SingItHome", category: "Audio")
    private let onSuspend: () -> Void
    private var active = false
    private var suspended = false

    init(onSuspend: @escaping () -> Void) {
        self.onSuspend = onSuspend
        super.init()
        let center = NotificationCenter.default
        center.addObserver(self, selector: #selector(backgrounded), name: UIApplication.didEnterBackgroundNotification, object: nil)
        center.addObserver(self, selector: #selector(foregrounded), name: UIApplication.didBecomeActiveNotification, object: nil)
        center.addObserver(self, selector: #selector(interrupted), name: AVAudioSession.interruptionNotification, object: session)
        center.addObserver(self, selector: #selector(mediaServicesReset), name: AVAudioSession.mediaServicesWereResetNotification, object: session)
    }

    private func configure() throws {
        var options: AVAudioSession.CategoryOptions = [.defaultToSpeaker, .allowBluetoothA2DP]
#if compiler(>=6.2)
        options.insert(.allowBluetoothHFP)
#else
        options.insert(.allowBluetooth)
#endif
        try session.setCategory(.playAndRecord, mode: .default, options: options)
    }

    // Configure routing without starting a recording or taking audio focus on the home screen.
    func prepare() {
        do { try configure() }
        catch { log.error("Audio configuration failed: \(error.localizedDescription, privacy: .public)") }
    }

    // Call when the player grants this web document access to the microphone.
    func activate() throws {
        guard UIApplication.shared.applicationState != .background else { throw CancellationError() }
        try configure()
        try session.setActive(true)
        active = true
        suspended = false
    }

    private func suspendRound() {
        guard !suspended else { return }
        suspended = true
        onSuspend()
    }

    @objc private func backgrounded() {
        suspendRound()
        guard active else { return }
        active = false
        do { try session.setActive(false, options: .notifyOthersOnDeactivation) }
        catch { log.error("Audio deactivation failed: \(error.localizedDescription, privacy: .public)") }
    }

    @objc private func foregrounded() {
        guard suspended else { return }
        suspended = false
        prepare()
    }

    @objc private func interrupted(_ notification: Notification) {
        guard let raw = notification.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
              let type = AVAudioSession.InterruptionType(rawValue: raw) else { return }
        switch type {
        case .began:
            active = false // iOS has already deactivated the session.
            suspendRound()
        case .ended:
            if UIApplication.shared.applicationState == .active { foregrounded() }
        @unknown default: break
        }
    }

    @objc private func mediaServicesReset() {
        active = false
        suspendRound()
        if UIApplication.shared.applicationState == .active { foregrounded() }
    }
}
