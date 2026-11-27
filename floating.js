(() => {
  const online = "/play/online";
  const onlineRoute = /^(?:\/[a-z]{2}(?:-[a-z]{2})?)?\/play\/online\/?$/i;
  const gameRoute = /^(?:\/[a-z]{2}(?:-[a-z]{2})?)?\/game\/(?:live\/)?\d+\/?$/i;
  const compactId = "smb-chess-compact";
  const pip = window.documentPictureInPicture;
  const portuguese = /^pt(?:-|$)/i.test(document.documentElement.lang || navigator.language);
  const labels = portuguese ? {
    search: "Buscar partida",
    cancel: "Cancelar busca",
    resign: "Desistir",
    abort: "Abortar",
    next: "Buscar partida",
    loading: "Carregando…",
    pin: "Sempre no topo",
    unavailable: "Sempre no topo indisponível",
    confirm: "Confirmar",
    confirmOnBoard: "Confirmar no tabuleiro",
    back: "Voltar",
    wait: "Aguarde…",
    open: "Abrir no Chess.com",
  } : {
    search: "Find game",
    cancel: "Cancel search",
    resign: "Resign",
    abort: "Abort",
    next: "Find game",
    loading: "Loading…",
    pin: "Always on top",
    unavailable: "Always on top unavailable",
    confirm: "Confirm",
    confirmOnBoard: "Confirm on the board",
    back: "Back",
    wait: "Please wait…",
    open: "Open Chess.com",
  };

  const shellCss = `
    body {
      margin: 0;
      height: 100dvh;
      display: grid;
      grid-template-rows: minmax(0, 1fr) auto;
      background: #161815;
      color: #f2f3ee;
      font: 600 13px system-ui, sans-serif;
    }
    iframe { height: 100%; width: 100%; border: 0; }
  `;

  const toolbarCss = `
    .smb-chess-toolbar {
      box-sizing: border-box;
      display: flex;
      gap: 6px;
      padding: 6px 0;
      width: min(100%, calc(100dvh - 102px));
      min-width: min(144px, 100%);
      justify-self: center;
    }
    .smb-chess-toolbar button {
      box-sizing: border-box;
      flex: 1;
      min-height: 34px;
      border: 1px solid #495541;
      border-radius: 6px;
      padding: 4px;
      background: #293925;
      color: inherit;
      font: inherit;
      cursor: pointer;
    }
    .smb-chess-toolbar button:hover:enabled { background: #394e34; }
    .smb-chess-toolbar button[data-danger] { background: #462c2a; border-color: #714846; }
    .smb-chess-toolbar button[data-danger]:hover:enabled { background: #613b37; }
    .smb-chess-toolbar button:disabled { opacity: .6; cursor: default; }
  `;

  const compactCss = `
    body { --smb-board-size: min(100vw, max(0px, calc(100dvh - 102px))); }
    #${compactId} {
      position: fixed;
      z-index: 10;
      left: 50%;
      bottom: max(0px, calc((100dvh - 102px - var(--smb-board-size)) / 2));
      transform: translateX(-50%);
      font: 600 13px system-ui, sans-serif;
      color: #f2f3ee;
    }
    #board-layout-main { align-self: center !important; translate: 0 -23px; }
    #${compactId} button { min-width: 0; }
    #${compactId} .smb-chess-pin { flex: 0 0 38px; }
  `;

  const boardCss = `
    html, body {
      margin: 0 !important;
      width: 100% !important;
      height: 100% !important;
      min-height: 0 !important;
      overflow: hidden !important;
      background: #161815 !important;
      scroll-behavior: auto !important;
    }
    body {
      display: grid !important;
      grid: minmax(0, 1fr) / minmax(0, 1fr) !important;
      align-items: center !important;
      justify-items: center !important;
      padding: 0 !important;
      transform: none !important;
      --smb-board-size: min(100vw, max(0px, calc(100dvh - 56px)));
    }
    body > :is(.board-layout-nav, #mobile-top-section, .board-layout-ad,
      .board-layout-comments, #onetrust-consent-sdk, .board-layout-footer),
    #board-layout-main :is(.board-layout-controls, .board-layout-evaluation, .board-layout-pieces) {
      display: none !important;
    }
    #board-layout-sidebar {
      position: fixed !important;
      display: flex !important;
      left: -3000px !important;
      top: 0 !important;
      width: 380px !important;
      height: 480px !important;
      pointer-events: none !important;
    }
    #board-layout-main {
      grid-area: 1 / 1 !important;
      display: grid !important;
      grid-template: 24px var(--smb-board-size) 24px / var(--smb-board-size) !important;
      gap: 4px !important;
      margin: 0 !important;
      width: var(--smb-board-size) !important;
      height: auto !important;
      min-width: 0 !important;
      min-height: 0 !important;
      max-height: none !important;
      padding: 0 !important;
      transform: none !important;
    }
    #board-layout-main > .board-layout-player {
      grid-column: 1 !important;
      align-self: stretch !important;
      justify-self: stretch !important;
      margin: 0 !important;
      min-height: 0 !important;
      height: 24px !important;
      width: 100% !important;
    }
    #board-layout-player-top { grid-row: 1 !important; }
    #board-layout-player-bottom { grid-row: 3 !important; }
    #board-layout-main .clock-component {
      height: 24px !important;
      min-height: 0 !important;
      width: auto !important;
      padding: 0 6px !important;
      font-size: 14px !important;
    }
    #board-layout-main .player-avatar { display: none !important; }
    #board-layout-chessboard {
      position: relative !important;
      grid-area: 2 / 1 !important;
      display: grid !important;
      grid-template: 100% / 100% !important;
      width: var(--smb-board-size) !important;
      height: var(--smb-board-size) !important;
      min-width: 0 !important;
      min-height: 0 !important;
      max-width: none !important;
      max-height: none !important;
      margin: 0 !important;
    }
    #board-layout-chessboard > :is(.board, wc-chess-board) {
      grid-area: 1 / 1 !important;
      width: 100% !important;
      height: 100% !important;
      min-width: 0 !important;
      min-height: 0 !important;
      max-width: none !important;
      max-height: none !important;
      margin: 0 !important;
    }
    :is(#confirm-popover, #confirm-popover-inline):has(button) {
      position: fixed !important;
      z-index: 2147483000 !important;
      inset: 50% auto auto 50% !important;
      transform: translate(-50%, -50%) !important;
    }
    :is(#confirm-popover, #confirm-popover-inline) [data-popper-placement] {
      position: relative !important;
      inset: auto !important;
      transform: none !important;
    }
  `;

  function actionIn(doc) {
    const sidebar = doc.querySelector("#board-layout-sidebar");
    if (!sidebar) return null;

    const patterns = {
      resign: /^(resign\b|desistir\b|abandonar\b)/,
      abort: /^(abort\b|abortar\b|anular\b)/,
      cancel: /^(cancel(?: search| challenge)?|cancelar(?: (?:a )?(?:busca|pesquisa)| (?:o )?desafio)?)$/,
      search: /^(start game|play|find (?:a )?(?:game|match)|jogar|comecar (?:a )?partida|iniciar (?:a )?partida)$/,
      next: /^(new game|nova partida)$/,
    };
    const tabList = [...sidebar.querySelectorAll('[role="tab"]')];
    const controls = [...sidebar.querySelectorAll('button, [role="button"]'), ...tabList];
    for (const [kind, pattern] of Object.entries(patterns)) {
      const target = controls.find((control) => {
        const title = [control.getAttribute("aria-label"), control.title,
          control.getAttribute("data-tooltip-content"), control.getAttribute("data-tooltip"),
          control.textContent];
        return !control.matches(':disabled, [aria-disabled="true"], [aria-selected="true"]')
          && control.getClientRects().length > 0
          && doc.defaultView.getComputedStyle(control).visibility === "visible"
          && title.some((value) => value && pattern.test(value.trim().toLowerCase()
            .normalize("NFD").replace(/\p{Diacritic}/gu, "")));
      });
      if (target) return { kind, target };
    }
    return null;
  }

  function putStyle(doc, css) {
    const sheet = new doc.defaultView.CSSStyleSheet();
    sheet.replaceSync(css);
    doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet];
  }

  function makeToolbar(doc) {
    const footer = doc.createElement("footer");
    footer.className = "smb-chess-toolbar";
    const action = doc.createElement("button");
    const back = doc.createElement("button");
    action.type = back.type = "button";
    back.textContent = labels.back;
    back.hidden = true;
    footer.append(action, back);
    doc.body.append(footer);
    return { footer, action, back };
  }

  function nativeConfirmation(doc) {
    const target = doc?.querySelector("#confirm-popover button, #confirm-popover-inline button");
    return !!target?.getClientRects().length
      && doc.defaultView.getComputedStyle(target).visibility === "visible";
  }

  function toolbar({ action, back }, read, onEmpty) {
    let pendingUntil = 0;
    let confirmTarget = null;
    function update() {
      const { command, board, inner, emptyLabel } = read();
      const active = command?.kind === "resign" || command?.kind === "abort";
      if (confirmTarget !== command?.target) confirmTarget = null;
      const confirming = nativeConfirmation(inner);
      const waiting = Date.now() < pendingUntil;
      const label = waiting ? labels.wait : confirming ? labels.confirmOnBoard
        : confirmTarget ? labels.confirm : (board ? labels[command?.kind] : undefined)
          ?? emptyLabel;
      if (action.textContent !== label) action.textContent = label;
      action.disabled = waiting || confirming || label === labels.loading;
      action.toggleAttribute("data-danger", active);
      back.hidden = !confirmTarget;
    }
    back.onclick = () => {
      confirmTarget = null;
      update();
    };
    action.onclick = () => {
      const { command, inner, board } = read();
      if (!command || !board) {
        onEmpty(inner, board);
        return;
      }
      if (command.kind === "resign" || command.kind === "abort") {
        if (confirmTarget !== command.target) {
          confirmTarget = command.target;
          update();
          return;
        }
        confirmTarget = null;
      }
      pendingUntil = Date.now() + 450;
      command.target.click();
      update();
    };
    return update;
  }

  function openCompact() {
    if (document.getElementById(compactId)) return;
    const controls = makeToolbar(document);
    controls.footer.id = compactId;
    putStyle(document, boardCss + toolbarCss + compactCss);
    document.querySelector("#board-layout-sidebar")?.setAttribute("aria-hidden", "true");
    const lobby = location.pathname.match(/^\/[a-z]{2}(?:-[a-z]{2})?(?=\/)/i)?.[0] ?? "";
    const loadingUntil = Date.now() + 12000;
    const update = toolbar(controls, () => {
      const board = document.querySelector("#board-layout-chessboard");
      const command = actionIn(document);
      const emptyLabel = board && gameRoute.test(location.pathname) && Date.now() >= loadingUntil
        ? labels.next : labels.loading;
      return { command, board, inner: document, emptyLabel };
    }, () => location.assign(lobby + online));
    if (pip) {
      const pin = document.createElement("button");
      pin.className = "smb-chess-pin";
      pin.type = "button";
      pin.textContent = "📌";
      pin.title = labels.pin;
      pin.setAttribute("aria-label", labels.pin);
      pin.onclick = async () => {
        try {
          await openBoard();
        } catch {
          pin.title = labels.unavailable;
          pin.setAttribute("aria-label", labels.unavailable);
        }
      };
      controls.footer.append(pin);
    }
    window.setInterval(update, 250);
    update();
  }

  async function openBoard() {
    if (pip.window && !pip.window.closed) {
      pip.window.focus();
      return;
    }
    const floating = await pip.requestWindow({ width: 368, height: 470 });
    const doc = floating.document;
    doc.documentElement.lang = portuguese ? "pt-BR" : "en";
    doc.title = "Xadrez Flutuante";
    putStyle(doc, shellCss + toolbarCss);

    const frame = doc.createElement("iframe");
    frame.title = "Tabuleiro do Chess.com";
    frame.style.visibility = "hidden";
    const controls = makeToolbar(doc);
    doc.body.prepend(frame);

    const from = location.pathname;
    const locale = from.match(/^\/[a-z]{2}(?:-[a-z]{2})?(?=\/)/i)?.[0] ?? "";
    const lobby = locale + online;
    const startUrl = onlineRoute.test(from) || gameRoute.test(from) ? location.href : lobby;
    let useSiteLobby = onlineRoute.test(from);
    let lastGame = null;
    let expectedGame = null;
    let observer = null;
    let styled = null;
    let waitForBoardUntil = Date.now() + 12000;

    function view() {
      if (useSiteLobby && gameRoute.test(location.pathname)) {
        useSiteLobby = false;
        lastGame = expectedGame = location.href;
        frame.style.visibility = "hidden";
        frame.src = expectedGame;
        waitForBoardUntil = Date.now() + 12000;
      }
      try {
        const inner = frame.contentDocument;
        if (!inner || inner.URL === "about:blank") return {};
        if (expectedGame && inner.location.pathname !== new URL(expectedGame).pathname) return {};
        expectedGame = null;
        return { inner, board: inner.querySelector("#board-layout-chessboard") };
      } catch {
        return {};
      }
    }

    function read() {
      const { inner, board } = view();
      // The source page already holds the selected game settings.
      const fromSite = useSiteLobby && actionIn(document);
      const command = ["search", "cancel"].includes(fromSite?.kind)
        ? fromSite : inner && actionIn(inner);
      if (board && styled !== inner) {
        observer?.disconnect();
        putStyle(inner, boardCss);
        inner.querySelector("#board-layout-sidebar")?.setAttribute("aria-hidden", "true");
        styled = inner;
        observer = new MutationObserver(render);
        observer.observe(inner.documentElement, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["disabled", "aria-disabled", "aria-selected"],
        });
      }
      frame.style.visibility = board ? "visible" : "hidden";
      const active = command?.kind === "resign" || command?.kind === "abort";
      if (active && gameRoute.test(inner.location.pathname)) lastGame = inner.location.href;
      if (!active && command) lastGame = null;
      const canOpenLobby = board && gameRoute.test(inner.location.pathname);
      const emptyLabel = Date.now() < waitForBoardUntil ? labels.loading
        : canOpenLobby ? labels.next : labels.open;
      return { command, board, inner, emptyLabel };
    }

    const render = toolbar(controls, read, (inner, board) => {
      if (board && gameRoute.test(inner.location.pathname)) {
        waitForBoardUntil = Date.now() + 12000;
        frame.style.visibility = "hidden";
        frame.src = lobby;
      } else {
        floating.close();
      }
    });

    frame.addEventListener("load", render);
    const ticker = window.setInterval(render, 250);
    floating.addEventListener("pagehide", () => {
      window.clearInterval(ticker);
      observer?.disconnect();
      chrome.runtime.sendMessage({ type: "pip", open: false }).catch(() => {});
      if (lastGame && lastGame !== location.href) location.assign(lastGame);
    }, { once: true });
    frame.src = startUrl;
    render();
    await chrome.runtime.sendMessage({ type: "pip", open: true });
  }

  openCompact();
})();
