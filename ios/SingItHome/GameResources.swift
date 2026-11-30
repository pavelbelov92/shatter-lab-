import Foundation
import UniformTypeIdentifiers
import WebKit

/// A stable local origin keeps progress between launches and works offline.
final class GameResources: NSObject, WKURLSchemeHandler {
    static let scheme = "singithome"
    static let home = URL(string: "singithome://localhost/index.html?nostats")!
    private let root = Bundle.main.bundleURL.appendingPathComponent("Game", isDirectory: true).standardizedFileURL

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url, url.scheme == Self.scheme, url.host == "localhost" else {
            task.didFailWithError(URLError(.unsupportedURL))
            return
        }
        let relative = url.path == "/" ? "index.html" : String(url.path.dropFirst())
        let file = root.appendingPathComponent(relative).standardizedFileURL
        guard file.path.hasPrefix(root.path + "/"), let data = try? Data(contentsOf: file, options: .mappedIfSafe) else {
            task.didFailWithError(URLError(.fileDoesNotExist))
            return
        }
        let mimeType = UTType(filenameExtension: file.pathExtension)?.preferredMIMEType ?? "application/octet-stream"
        // Fetch exposes a plain URLResponse as status 0, so the game rejects valid audio.
        let headers = ["Content-Type": mimeType, "Content-Length": String(data.count)]
        guard let response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: headers) else {
            task.didFailWithError(URLError(.badServerResponse))
            return
        }
        task.didReceive(response)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {
        // Each bundled resource is delivered synchronously during start.
    }
}
