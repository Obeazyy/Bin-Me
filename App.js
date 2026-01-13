const API_URL = "https://api.upcitemdb.com/prod/trial/lookup";

let history = JSON.parse(localStorage.getItem("history")) || [];
let bookmarks = JSON.parse(localStorage.getItem("bookmarks")) || [];

function showTab(tab) {
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.getElementById(tab).classList.add("active");
  if (tab === "recent") renderRecent();
  if (tab === "bookmarks") renderBookmarks();
}

// -------- BARCODE SCANNER --------
document.getElementById("scanBtn").onclick = () => {
  Quagga.init({
    inputStream: {
      type: "LiveStream",
      target: document.querySelector("#scanner"),
      constraints: { facingMode: "environment" }
    },
    decoder: {
      readers: ["upc_reader", "ean_reader"]
    }
  }, err => {
    if (!err) Quagga.start();
  });

  Quagga.onDetected(data => {
    Quagga.stop();
    lookupProduct(data.codeResult.code);
  });
};

// -------- LOOKUP --------
function manualLookup() {
  const code = document.getElementById("manualInput").value;
  lookupProduct(code);
}

function lookupProduct(code) {
  fetch(`${API_URL}?upc=${code}`)
    .then(res => res.json())
    .then(data => {
      if (!data.items || data.items.length === 0) {
        showResult("No exact match found.");
        return;
      }

      const item = data.items[0];
      saveHistory(item);
      displayItem(item);
    })
    .catch(() => showResult("Lookup failed."));
}

// -------- DISPLAY --------
function displayItem(item) {
  const html = `
    <div class="item">
      <h3>${item.title || "Unknown Item"}</h3>
      <img src="${item.images?.[0] || ""}" />
      <p>${item.description || "No description available."}</p>
      <p><strong>Price:</strong> ~$${item.lowest_recorded_price || "N/A"}</p>
      <button onclick='bookmark(${JSON.stringify(item)})'>Bookmark</button>
    </div>
  `;
  document.getElementById("result").innerHTML = html;
}

function showResult(msg) {
  document.getElementById("result").innerHTML = `<p>${msg}</p>`;
}

// -------- HISTORY --------
function saveHistory(item) {
  history.unshift(item);
  history = history.slice(0, 10);
  localStorage.setItem("history", JSON.stringify(history));
}

function renderRecent() {
  document.getElementById("recent").innerHTML =
    history.map(i => `<div class="item">${i.title}</div>`).join("");
}

// -------- BOOKMARKS --------
function bookmark(item) {
  bookmarks.push(item);
  localStorage.setItem("bookmarks", JSON.stringify(bookmarks));
  alert("Bookmarked!");
}

function renderBookmarks() {
  document.getElementById("bookmarks").innerHTML =
    bookmarks.map(i => `<div class="item">${i.title}</div>`).join("");
}
