import AppKit
import WebKit

// O app e o agente compartilham o acervo no disco. Só o app inicia o servidor da janela.
@MainActor
final class Studio: NSObject, NSApplicationDelegate, NSWindowDelegate, WKNavigationDelegate,
    WKUIDelegate, WKDownloadDelegate {
    let host = Process()
    let lifetime = Pipe()
    let checking = CommandLine.arguments.contains("--check")
    var window: NSWindow!
    var web: WKWebView!
    var home: URL?
    var quitting = false

    func applicationDidFinishLaunching(_ notification: Notification) {
        let config = WKWebViewConfiguration()
        config.preferences.isElementFullscreenEnabled = true
        web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.allowsBackForwardNavigationGestures = true
        let size = NSScreen.main?.visibleFrame.size ?? NSSize(width: 1280, height: 800)
        let rect = NSMakeRect(0, 0, min(size.width - 32, 1460), min(size.height - 54, 940))
        window = NSWindow(contentRect: rect, styleMask: [.titled, .closable, .miniaturizable, .resizable],
                          backing: .buffered, defer: false)
        window.minSize = NSSize(width: 960, height: 640)
        window.title = "ThreeDim Studio"
        window.contentView = web
        window.delegate = self
        window.isReleasedWhenClosed = false
        window.setFrameAutosaveName("Studio")
        window.center()
        NSApp.appearance = NSAppearance(named: .darkAqua)
        let bar = NSMenu()
        func menu(_ title: String) -> NSMenu {
            let item = NSMenuItem()
            bar.addItem(item)
            let submenu = NSMenu(title: title)
            item.submenu = submenu
            return submenu
        }
        menu("ThreeDim Studio").addItem(withTitle: "Encerrar ThreeDim Studio",
            action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        let file = menu("Arquivo")
        file.addItem(withTitle: "Salvar cena", action: #selector(save), keyEquivalent: "s").target = self
        file.addItem(withTitle: "Fechar janela", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
        let edit = menu("Editar")
        for (name, command, key) in [("Desfazer", "undo:", "z"), ("Recortar", "cut:", "x"),
                                      ("Copiar", "copy:", "c"), ("Colar", "paste:", "v"),
                                      ("Selecionar tudo", "selectAll:", "a")] {
            edit.addItem(withTitle: name, action: Selector(command), keyEquivalent: key)
        }
        let nav = menu("Navegar")
        nav.addItem(withTitle: "Voltar", action: #selector(WKWebView.goBack(_:)), keyEquivalent: "[").target = web
        nav.addItem(withTitle: "Avançar", action: #selector(WKWebView.goForward(_:)), keyEquivalent: "]").target = web
        NSApp.mainMenu = bar
        if !checking {
            window.makeKeyAndOrderFront(nil)
            NSApp.activate(ignoringOtherApps: true)
        }
        let root = Bundle.main.bundleURL.deletingLastPathComponent()
        guard let path = Bundle.main.object(forInfoDictionaryKey: "NodePath") as? String else { fail() }
        host.currentDirectoryURL = root
        host.executableURL = URL(fileURLWithPath: path)
        host.arguments = ["desktop/host.ts"]
        host.standardInput = lifetime
        let output = Pipe()
        host.standardOutput = output
        host.terminationHandler = { _ in
            DispatchQueue.main.async { if !self.quitting { self.fail() } }
        }
        do { try host.run() } catch { fail() }
        DispatchQueue.global().async {
            let bytes = output.fileHandleForReading.availableData
            DispatchQueue.main.async {
                let text = String(decoding: bytes, as: UTF8.self).trimmingCharacters(in: .whitespacesAndNewlines)
                guard let url = URL(string: text), url.host == "127.0.0.1", url.scheme == "http",
                      url.port != nil else { self.fail() }
                self.home = url
                self.web.load(URLRequest(url: url))
            }
        }
        if checking {
            DispatchQueue.main.asyncAfter(deadline: .now() + 35) { self.fail() }
        }
    }

    @objc func save() {
        web.evaluateJavaScript("document.activeElement.blur(); document.getElementById('save')?.click()")
    }

    func shutdown() {
        quitting = true
        try? lifetime.fileHandleForWriting.close()
        if host.isRunning { host.terminate() }
    }

    func fail() -> Never {
        shutdown()
        let reason = "Não foi possível abrir o Studio. Confira o volume, execute make setup e depois make -B desktop."
        if checking { FileHandle.standardError.write(Data((reason + "\n").utf8)) }
        else {
            let alert = NSAlert()
            alert.messageText = reason
            alert.runModal()
        }
        exit(1)
    }

    func windowShouldClose(_ sender: NSWindow) -> Bool {
        NSApp.terminate(nil)
        return false
    }

    func applicationShouldTerminate(_ sender: NSApplication) -> NSApplication.TerminateReply {
        if quitting || web == nil { return .terminateNow }
        web.evaluateJavaScript("document.body?.dataset.dirty === 'true'") { dirty, _ in
            var close = true
            if (dirty as? Bool) == true {
                let alert = NSAlert()
                alert.messageText = "Descartar alterações desta cena?"
                alert.addButton(withTitle: "Continuar editando")
                alert.addButton(withTitle: "Descartar e sair")
                close = alert.runModal() == .alertSecondButtonReturn
            }
            sender.reply(toApplicationShouldTerminate: close)
        }
        return .terminateLater
    }

    func applicationWillTerminate(_ notification: Notification) { shutdown() }

    func webView(_ view: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url, let home = home else { decisionHandler(.cancel); return }
        let local = url.scheme == home.scheme && url.host == home.host && url.port == home.port
        if action.shouldPerformDownload && (local || url.scheme == "blob" || url.scheme == "data") {
            decisionHandler(.download)
        } else if local && web.url?.path.hasPrefix("/cena/") == true &&
            (action.navigationType == .linkActivated || action.navigationType == .backForward) {
            view.evaluateJavaScript("document.body.dataset.dirty === 'true'") { dirty, _ in
                if dirty as? Bool == true {
                    let alert = NSAlert()
                    alert.messageText = "Sair desta cena sem salvar?"
                    alert.addButton(withTitle: "Continuar editando")
                    alert.addButton(withTitle: "Descartar alterações")
                    decisionHandler(alert.runModal() == .alertSecondButtonReturn ? .allow : .cancel)
                } else { decisionHandler(.allow) }
            }
        } else if local { decisionHandler(.allow) }
        else {
            if url.scheme == "https" && action.navigationType == .linkActivated { NSWorkspace.shared.open(url) }
            decisionHandler(.cancel)
        }
    }

    func webView(_ view: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        let panel = NSOpenPanel()
        panel.canChooseDirectories = false
        panel.beginSheetModal(for: window) { response in completionHandler(response == .OK ? panel.urls : nil) }
    }

    func webView(_ view: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) {
        download.delegate = self
    }

    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse,
                  suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
        let panel = NSSavePanel()
        panel.nameFieldStringValue = suggestedFilename
        panel.beginSheetModal(for: window) { response in completionHandler(response == .OK ? panel.url : nil) }
    }

    func webView(_ view: WKWebView, didFinish navigation: WKNavigation!) {
        if checking { print("Janela carregada", view.url?.path ?? ""); check() }
    }

    func check() {
        let projects = web.url?.path == "/projetos"
        let test = projects ? "!!document.querySelector('article .edit')" :
            "document.body.dataset.ready === 'true' && document.querySelector('canvas').width > 0"
        web.evaluateJavaScript(test) { ok, _ in
            if (ok as? Bool) == true {
                if projects {
                    self.web.load(URLRequest(url: URL(string: "/cena/003-mary-celeste", relativeTo: self.home!)!))
                } else {
                    print("Projetos e cena do Mary Celeste abertos em WKWebView.")
                    self.shutdown()
                    exit(0)
                }
            } else {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) { self.check() }
            }
        }
    }
}

MainActor.assumeIsolated {
    let application = NSApplication.shared
    let studio = Studio()
    application.setActivationPolicy(studio.checking ? .accessory : .regular)
    application.delegate = studio
    withExtendedLifetime(studio) { application.run() }
}
