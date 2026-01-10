const API_BASE = "http://localhost:4321";

const tableBody = document.getElementById("quotesBody");
const statusMessage = document.getElementById("statusMessage");

// Fetch pending quotes
async function loadPendingQuotes() {
  try {
    const res = await fetch(`${API_BASE}/api/quotes/pending`);
    const quotes = await res.json();

    tableBody.innerHTML = "";

    if (!quotes.length) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="4">No pending quotes 🎉</td>
        </tr>
      `;
      return;
    }

    quotes.forEach((quote) => {
      const row = document.createElement("tr");
      row.classList.add("clickable");

      row.innerHTML = `
        <td>${quote.clientName}</td>
        <td>${quote.quoteNumber}</td>
        <td>${quote.subject}</td>
        <td>${quote.grandTotalWithGST.toFixed(2)}</td>
      `;

      row.addEventListener("click", () =>
        approveQuote(quote.quoteNumber)
      );

      tableBody.appendChild(row);
    });
  } catch (err) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="4">Failed to load quotes</td>
      </tr>
    `;
    console.error(err);
  }
}

// Approve quote
async function approveQuote(quoteNumber) {
  if (!confirm(`Approve quote ${quoteNumber}?`)) return;

  try {
    const res = await fetch(
      `${API_BASE}/api/quotes/approve/${quoteNumber}`,
      { method: "PATCH" }
    );

    if (!res.ok) {
      throw new Error("Approval failed");
    }

    statusMessage.textContent = `Quote ${quoteNumber} approved ✔`;
    loadPendingQuotes(); // refresh table
  } catch (err) {
    statusMessage.textContent = `Failed to approve ${quoteNumber}`;
    console.error(err);
  }
}

// Init
loadPendingQuotes();
