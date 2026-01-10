// DOM references
const form = document.getElementById("quoteForm");
const addCostBtn = document.getElementById("addCostItem");
const fieldset = document.getElementById("costBreakdownFieldset");
const responseMsg = document.getElementById("responseMessage");
const subtotalInput = form.querySelector('input[name="subtotal"]');
const grandTotalInput = form.querySelector('input[name="grandTotalWithGST"]');

const GST_RATE = 0.1;

/* -------------------------------
   Recalculate totals
-------------------------------- */
function recalcTotals() {
  let subtotal = 0;

  fieldset.querySelectorAll(".cost-item").forEach(div => {
    const costInput = div.querySelector('input[name="cost"]');
    if (!costInput || costInput.value === "") return;

    const cost = Number(costInput.value);
    if (!isNaN(cost)) subtotal += cost;
  });

  subtotalInput.value = subtotal.toFixed(2);
  grandTotalInput.value = (subtotal * (1 + GST_RATE)).toFixed(2);
}

/* -------------------------------
   Attach cost item listeners
-------------------------------- */
function attachCostItemListeners(div, isFirst = false) {
  const quantityInput = div.querySelector('input[name="quantity"]');
  const unitPriceInput = div.querySelector('input[name="unitPrice"]');
  const costInput = div.querySelector('input[name="cost"]');
  const removeBtn = div.querySelector(".removeCostItem");

  function updateCost() {
    const q = Number(quantityInput?.value);
    const u = Number(unitPriceInput?.value);

    if (!isNaN(q) && !isNaN(u)) {
      costInput.value = (q * u).toFixed(2);
    } else {
      costInput.value = "";
    }

    recalcTotals();
  }

  quantityInput?.addEventListener("input", updateCost);
  unitPriceInput?.addEventListener("input", updateCost);

  if (!isFirst && removeBtn) {
    removeBtn.addEventListener("click", () => {
      div.remove();
      recalcTotals();
    });
  }
}

/* -------------------------------
   Initial cost item
-------------------------------- */
const firstItem = fieldset.querySelector(".cost-item");
if (firstItem) attachCostItemListeners(firstItem, true);

/* -------------------------------
   Add new cost item
-------------------------------- */
addCostBtn.addEventListener("click", () => {
  const div = document.createElement("div");
  div.className = "cost-item";

  div.innerHTML = `
    <textarea name="item" placeholder="Item" required></textarea>
    <input type="number" name="quantity" placeholder="Quantity">
    <input type="number" name="unitPrice" placeholder="Unit Price">
    <input type="number" name="cost" placeholder="Cost" readonly>
    <button type="button" class="removeCostItem">Remove</button>
  `;

  fieldset.insertBefore(div, addCostBtn);
  attachCostItemListeners(div);
});

/* -------------------------------
   Submit
-------------------------------- */
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const fd = new FormData(form);
  const costBreakdown = [];

  fieldset.querySelectorAll(".cost-item").forEach(div => {
    const item = div.querySelector('textarea[name="item"]')?.value.trim();
    const qty = div.querySelector('input[name="quantity"]')?.value;
    const unit = div.querySelector('input[name="unitPrice"]')?.value;
    const cost = div.querySelector('input[name="cost"]')?.value;

    if (!item || !cost) return;

    costBreakdown.push({
      item,
      quantity: qty ? Number(qty) : null,
      unitPrice: unit ? Number(unit) : null,
      cost: Number(cost)
    });
  });

  const payload = {
    clientName: fd.get("clientName"),
    attention: fd.get("attention"),
    email: fd.get("email"),
    date: fd.get("date") || null,
    subject: fd.get("subject"),
    scopeOfWorks: fd.get("scopeOfWorks"),
    durationDays: Number(fd.get("durationDays")),
    remarks: fd.get("remarks"),
    costBreakdown,
    subtotal: Number(subtotalInput.value),
    grandTotalWithGST: Number(grandTotalInput.value)
  };

  try {
    const res = await fetch("http://localhost:4321/api/quotes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed");

    responseMsg.textContent = `Quote submitted. Quote #: ${data.quoteNumber}`;
    form.reset();

    fieldset.querySelectorAll(".cost-item").forEach((div, i) => {
      if (i > 0) div.remove();
    });

    recalcTotals();
  } catch (err) {
    responseMsg.textContent = err.message;
  }
});
