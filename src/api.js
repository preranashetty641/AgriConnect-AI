
const API_URL = "https://agriconnect-ai-53pu.onrender.com/api";

// CROPS

export async function getCrops() {
  const response = await fetch(`${API_URL}/crops`);
  if (!response.ok) throw new Error("Could not load crops");
  return response.json();
}

export async function saveCrop(crop) {
  const response = await fetch(`${API_URL}/crops`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(crop),
  });

  if (!response.ok) throw new Error("Could not save crop");
  return response.json();
}

export async function updateCrop(id, crop) {
  const response = await fetch(`${API_URL}/crops/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(crop),
  });

  if (!response.ok) throw new Error("Could not update crop");
  return response.json();
}

export async function deleteCrop(id) {
  const response = await fetch(`${API_URL}/crops/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) throw new Error("Could not delete crop");
  return response.json();
}

// BIDS

export async function getBids(email) {
  const url = email
    ? `${API_URL}/bids?email=${encodeURIComponent(email)}`
    : `${API_URL}/bids`;

  const response = await fetch(url);
  if (!response.ok) throw new Error("Could not load bids");
  return response.json();
}

export async function submitBid(bid) {
  const response = await fetch(`${API_URL}/bids`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bid),
  });

  if (!response.ok) throw new Error("Could not submit bid");
  return response.json();
}

export async function updateBid(id, data) {
  const response = await fetch(`${API_URL}/bids/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Could not update bid");
  }

  return response.json();
}

// ORDERS

export async function getOrders(email) {
  const url = email
    ? `${API_URL}/orders?email=${encodeURIComponent(email)}`
    : `${API_URL}/orders`;

  const response = await fetch(url);
  if (!response.ok) throw new Error("Could not load orders");
  return response.json();
}

// LIVE WEATHER

export async function getLiveWeather(city) {
  const response = await fetch(
    `${API_URL}/weather?city=${encodeURIComponent(city)}`
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Could not load weather");
  }

  return response.json();
}
