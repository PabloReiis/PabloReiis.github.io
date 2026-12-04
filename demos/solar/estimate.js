const REDUCAO_MAXIMA = 0.95;
const format = new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"});
export const moeda = value => format.format(value);

export function bindSolar(document, onEstimate) {
  const bill = document.getElementById("conta");
  const shortcut = document.getElementById("faixa");
  const month = document.getElementById("mes");
  const year = document.getElementById("ano");

  function update(copy) {
    const value = bill.valueAsNumber;
    const valid = Number.isFinite(value) && bill.validity.valid;
    const monthly = value * REDUCAO_MAXIMA;
    month.textContent = valid ? moeda(monthly) : "—";
    year.textContent = valid ? moeda(monthly * 12) : "—";
    bill.setAttribute("aria-invalid", String(!valid));
    onEstimate?.({value, valid, copy});
  }

  bill.addEventListener("input", () => {
    if (Number.isFinite(bill.valueAsNumber)) shortcut.value = bill.value;
    update(true);
  });
  shortcut.addEventListener("input", () => {
    bill.value = shortcut.value;
    update(true);
  });
  update(false);
}
