import AVFAudio
import OSLog
import UIKit

@MainActor
final class GameAudio: NSObject {
    private let session = AVAudioSession.sharedInstance()
    private let log = Logger(subsystem: "SingItHome", category: "Audio")
    private let onSuspend: () -> Void

    init(onSuspend: @escaping () -> Void) {
        self.onSuspend = onSuspend
        super.init()
        let center = NotificationCenter.default
        center.addObserver(self, selector: #selector(backgrounded), name: UIApplication.didEnterBackgroundNotification, object: nil)
        center.addObserver(self, selector: #selector(mediaServicesReset), name: AVAudioSession.mediaServicesWereResetNotification, object: nil)
    }

    // WebKit owns capture and audio focus. The host only supplies the initial route.
    func prepare() {
        var options: AVAudioSession.CategoryOptions = [.defaultToSpeaker, .allowBluetoothA2DP]
#if compiler(>=6.2)
        options.insert(.allowBluetoothHFP)
#else
        options.insert(.allowBluetooth)
#endif
        do {
            try session.setCategory(.playAndRecord, mode: .default, options: options)
        } catch {
            log.error("Audio configuration failed: \(error.localizedDescription, privacy: .public)")
        }
    }

    @objc private func backgrounded() {
        onSuspend()
    }

    @objc private func mediaServicesReset() {
        prepare()
        onSuspend()
    }
}
