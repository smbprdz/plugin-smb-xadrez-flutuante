const origin = "https://www.chess.com";
const online = origin + "/play/online";
const playable = /^https:\/\/www\.chess\.com\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:play\/online|game\/(?:live\/)?\d+)\/?(?:[?#]|$)/i;
let opening;

async function session() {
  return (await chrome.storage.session.get("gameWindow")).gameWindow;
}

async function attach(tabId) {
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["floating.js"],
      injectImmediately: true,
    });
  } catch (error) {
    console.debug("Xadrez Flutuante:", error.message);
  }
}

async function openGame(tab) {
  const current = await session();
  if (current) {
    try {
      const window = await chrome.windows.get(current.windowId);
      if (window.state === "minimized") {
        await chrome.windows.update(window.id, { state: "normal" });
      }
      await chrome.windows.update(window.id, { focused: true });
      return;
    } catch {
      await chrome.storage.session.remove("gameWindow");
    }
  }
  const sourceTabs = playable.test(tab.url ?? "")
    ? await chrome.tabs.query({ windowId: tab.windowId })
    : [];
  const keepPage = sourceTabs.length > 1;
  const bounds = (await chrome.storage.local.get("gameSize")).gameSize ?? {
    width: 384,
    height: 529,
  };
  const window = await chrome.windows.create({
    ...(keepPage ? { tabId: tab.id } : { url: "about:blank" }),
    type: "popup",
    focused: true,
    ...bounds,
  });
  const tabId = window.tabs[0].id;
  await chrome.storage.session.set({ gameWindow: { windowId: window.id, tabId } });
  if (keepPage) {
    await attach(tabId);
  } else {
    const url = playable.test(tab.url ?? "") ? tab.url : online;
    await chrome.tabs.update(tabId, { url });
  }
}

chrome.action.onClicked.addListener((tab) => {
  opening ??= openGame(tab)
    .catch((error) => console.warn("Xadrez Flutuante:", error.message))
    .finally(() => { opening = undefined; });
});

chrome.tabs.onUpdated.addListener(async (tabId, change, tab) => {
  if (change.status !== "complete" || !playable.test(tab.url ?? "")) return;
  if ((await session())?.tabId === tabId) await attach(tabId);
});

chrome.windows.onBoundsChanged.addListener(async (window) => {
  if (window.state !== "normal" || (await session())?.windowId !== window.id) return;
  await chrome.storage.local.set({ gameSize: { width: window.width, height: window.height } });
});

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (message?.type !== "pip" || typeof message.open !== "boolean"
    || sender.frameId !== 0 || !playable.test(sender.url ?? "")) return;

  (async () => {
    const current = await session();
    if (current?.tabId !== sender.tab?.id || current?.windowId !== sender.tab?.windowId) return;
    await chrome.windows.update(current.windowId, { state: message.open ? "minimized" : "normal" });
    if (!message.open) await chrome.windows.update(current.windowId, { focused: true });
  })().then(() => respond(true), () => respond(false));
  return true;
});
