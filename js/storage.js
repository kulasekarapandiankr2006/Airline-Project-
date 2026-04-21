function saveData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// ✅ Universal Safe Data Fetcher
function getData(key) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Storage Error for " + key, e);
    return [];
  }
}
