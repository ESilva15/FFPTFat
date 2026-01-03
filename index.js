function GetCurrentTabID() {
  return browser.tabs.query({active: true, currentWindow: true})
    .then(tabs => {
      if (tabs.length > 0) {
        return tabs[0].id
      }
      throw new Error("no active tab found");
    })
}

function sendQRToContentScript(tabId, qrString) {
  browser.tabs.sendMessage(tabId, {
    action: "parseQR",
    qr: qrString
  })
  .then(response => {
    console.log("Content script responded:", response);
  })
  .catch(err => {
    console.error("Could not send message:", err);
  });
}

const form = document.querySelector("#qr-form");
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const data = new FormData(form);
  const obj = Object.fromEntries(data);

  GetCurrentTabID()
    .then(tabID => sendQRToContentScript(tabID, obj["qr-code"]))
    .catch(err => console.error(err));
});
