import UIKit
import WebKit
import AVFoundation

// serves the game files, so that the engine's worker and wasm can load
final class Assets: NSObject, WKURLSchemeHandler {
    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else { return }
        let file = Bundle.main.bundleURL.appendingPathComponent("web").appendingPathComponent(url.path)
        let types = ["html": "text/html; charset=utf-8", "js": "application/javascript; charset=utf-8",
                     "wasm": "application/wasm", "svg": "image/svg+xml", "png": "image/png"]
        let data = try? Data(contentsOf: file)
        let headers = ["Content-Type": types[file.pathExtension] ?? "application/octet-stream",
                       "Content-Length": String(data?.count ?? 0), "Access-Control-Allow-Origin": "*"]
        let response = HTTPURLResponse(url: url, statusCode: data == nil ? 404 : 200,
                                       httpVersion: "HTTP/1.1", headerFields: headers)!
        task.didReceive(response)
        task.didReceive(data ?? Data())
        task.didFinish()
    }
    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

final class GameController: UIViewController, WKScriptMessageHandler {
    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.01, green: 0.04, blue: 0.03, alpha: 1)
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(Assets(), forURLScheme: "app")
        config.mediaTypesRequiringUserActionForPlayback = []
        // stands in for the Android bridge (save, share, vibration)
        let shim = """
        window.Droid={save:function(n,t){webkit.messageHandlers.droid.postMessage({k:'save',n:n,t:t})},
        share:function(t){webkit.messageHandlers.droid.postMessage({k:'share',t:t})},old:function(){return ''},keep:function(){}};
        navigator.vibrate=function(d){webkit.messageHandlers.droid.postMessage({k:'vib',d:d});return true};
        var s=document.createElement('style');
        s.textContent='*{-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}input,textarea{-webkit-user-select:text}';
        document.documentElement.appendChild(s);
        """
        config.userContentController.addUserScript(WKUserScript(source: shim, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        config.userContentController.add(self, name: "droid")

        let web = WKWebView(frame: .zero, configuration: config)
        web.isOpaque = false
        web.backgroundColor = view.backgroundColor
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(web)
        let safe = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo: safe.topAnchor),
            web.bottomAnchor.constraint(equalTo: safe.bottomAnchor),
            web.leadingAnchor.constraint(equalTo: safe.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: safe.trailingAnchor)
        ])
        web.load(URLRequest(url: URL(string: "app://local/index.html")!))
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any], let kind = body["k"] as? String else { return }
        if kind == "vib" {
            let ms = (body["d"] as? NSNumber)?.intValue ?? 12
            UIImpactFeedbackGenerator(style: ms > 20 ? .medium : .light).impactOccurred()
            return
        }
        guard let text = body["t"] as? String else { return }
        var item: Any = text
        if kind == "save" {
            let url = FileManager.default.temporaryDirectory.appendingPathComponent(body["n"] as? String ?? "game.pgn")
            try? text.write(to: url, atomically: true, encoding: .utf8)
            item = url
        }
        let sheet = UIActivityViewController(activityItems: [item], applicationActivities: nil)
        sheet.popoverPresentationController?.sourceView = view
        sheet.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 0, height: 0)
        present(sheet, animated: true)
    }
}

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?

    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        try? AVAudioSession.sharedInstance().setCategory(.playback, options: .mixWithOthers)
        window = UIWindow(frame: UIScreen.main.bounds)
        window?.rootViewController = GameController()
        window?.makeKeyAndVisible()
        return true
    }
}
