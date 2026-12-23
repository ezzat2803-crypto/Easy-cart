// All AJAX requests live here (JSON and XML).

// JSON: product list from the database.
async function loadProducts() {
  const response = await fetch("api/products.php");
  if (!response.ok) throw new Error("Products request failed");
  return response.json();
}

// XML: city list, parsed with DOMParser.
async function loadCities() {
  const response = await fetch("data/cities.xml");
  if (!response.ok) throw new Error("Cities request failed");
  const xml = new DOMParser().parseFromString(await response.text(), "application/xml");
  if (xml.querySelector("parsererror")) throw new Error("Bad XML");
  return Array.from(xml.getElementsByTagName("city"), city => city.textContent);
}

function fillCities(select, cities) {
  cities.forEach(name => select.add(new Option(name, name)));
}

// JSON: send the order; always returns an object with "ok".
async function sendOrder(order) {
  try {
    const response = await fetch("api/order.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order)
    });
    return await response.json();
  } catch {
    return { ok: false, message: "The server could not be reached." };
  }
}
