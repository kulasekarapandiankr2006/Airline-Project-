const cities_from = [
  "Chennai", "Delhi", "Mumbai", "Bangalore", "Hyderabad", "Kolkata", "Pune", "Ahmedabad", "Jaipur", "Goa",
  "Dubai", "Doha", "Frankfurt", "London", "New York", "Singapore", "Paris", "Tokyo", "Sydney"
];
const cities_to = [
  "Delhi", "Chennai", "Mumbai", "Bangalore", "Kolkata", "Hyderabad", "Pune", "Ahmedabad", "Jaipur", "Goa",
  "Dubai", "Doha", "Frankfurt", "London", "New York", "Singapore", "Paris", "Tokyo", "Sydney"
];
const airlines = ["IndiGo", "Air India", "Vistara", "SpiceJet", "Emirates", "Qatar Airways", "Lufthansa", "Singapore Airlines", "Air France", "British Airways", "JAL", "Qantas"];

const intlPricingTiers = {
  "Dubai": 12000, "Doha": 15000, "Singapore": 18000, "Frankfurt": 35000, "Paris": 38000, "London": 42000,
  "Tokyo": 45000, "Sydney": 55000, "New York": 65000
};

const flightDB = [];
let flight_id = 9000;

for (let i = 0; i < cities_from.length; i++) {
  const f = cities_from[i];
  for (let j = 0; j < cities_to.length; j++) {
    const t = cities_to[j];
    if (f === t) continue;
    
    // Generate 7 exact flights per route mapped
    for (let k = 0; k < 7; k++) {
      flight_id++;
      const airline = airlines[flight_id % airlines.length];
      const hr = 5 + (k * 2);
      const arr_hr = (hr + 2 + ((k % 2) + Math.floor(Math.random() * 5))) % 24;
      
      const dep = (hr < 10 ? "0" + hr : hr) + ":30";
      const arr = (arr_hr < 10 ? "0" + arr_hr : arr_hr) + ":45";
      
      let price = 3500 + (k * 800) + Math.floor(Math.random() * 2000);
      
      if (intlPricingTiers[t]) { price += intlPricingTiers[t]; }
      if (intlPricingTiers[f]) { price += intlPricingTiers[f] * 0.5; }

      
      flightDB.push({
        id: flight_id,
        airline: airline,
        from: f,
        to: t,
        departure: dep,
        arrival: arr,
        price: price,
        flightNo: "SF-" + flight_id
      });
    }
  }
}

// Explicit filtering engine natively exporting the DB
function getFlights(fromCity, toCity, date) {
  let results = flightDB;
  
  if (fromCity && fromCity !== "Any") {
    results = results.filter(f => f.from.toLowerCase() === fromCity.toLowerCase());
  }
  
  if (toCity && toCity !== "Any") {
    results = results.filter(f => f.to.toLowerCase() === toCity.toLowerCase());
  }
  
  return results; 
}

console.log("flights.js fully loaded. Total flights manually explicitly mapped:", flightDB.length);