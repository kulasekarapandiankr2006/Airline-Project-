const airportCodes = {
  "Chennai": "MAA",
  "Delhi": "DEL",
  "Mumbai": "BOM",
  "Bangalore": "BLR",
  "Hyderabad": "HYD",
  "Kolkata": "CCU",
  "Dubai": "DXB",
  "Doha": "DOH",
  "Frankfurt": "FRA"
};

function getDuration(dep, arr){
  return "2h 45m";
}

// ================================
// GLOBAL GLASSMORPHIC TOAST OVERRIDE
// ================================
window.alert = function(message) {
  let container = document.getElementById("toast-container");
  if(!container){
    container = document.createElement("div");
    container.id = "toast-container";
    document.body.appendChild(container);
  }
  const toast = document.createElement("div");
  toast.className = "toast show";
  // Convert standard newlines to HTML breaks organically if parsing complex strings cleanly
  toast.innerHTML = message.replace(/\\n/g, '<br>');
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 400);
  }, 4000);
};

window.showToast = window.alert;

function loading(nextPage){
  const l = document.getElementById("loader");
  if(l) l.style.display = "block";

  setTimeout(()=>{
    window.location = nextPage;
  }, 1000);
}

document.addEventListener("DOMContentLoaded", () => {
  if(!document.getElementById("loader")){
    const loader = document.createElement("div");
    loader.id = "loader";
    loader.className = "loader";
    document.body.appendChild(loader);
  }

  const path = window.location.pathname;
  if(!path.includes("index.html") && !path.includes("login.html") && !path.includes("signup.html") && !path.includes("dashboard.html")) {
    if(!document.querySelector(".back-btn")){
      const backBtn = document.createElement("button");
      backBtn.className = "back-btn";
      backBtn.innerHTML = "← Back";
      backBtn.onclick = () => window.history.back();
      document.body.appendChild(backBtn);
    }
  }

  // GLOBAL NAVBAR OVERRIDE (Feels like real website)
  const nav = document.querySelector(".navbar");
  if(nav) {
    if(!nav.hasAttribute("data-upgraded")) {
      const isLogin = window.location.pathname.includes("login.html") || window.location.pathname.includes("signup.html");
      const logoutHtml = isLogin ? "" : `<button onclick="logout()" style="width: auto; padding: 8px 15px; background: #ff4c4c;">Logout</button>`;
      
      const currentUserStr = localStorage.getItem("currentUser");
      const currentUser = currentUserStr ? JSON.parse(currentUserStr) : null;
      const isAdmin = currentUser && currentUser.email === "admin@gmail.com";
      
      nav.innerHTML = `
        <a href="search.html" class="logo" style="margin-right:auto;">✈ AirBook</a>
        <div style="display:flex; align-items:center;">
          ${!isLogin ? `
            <a href="search.html">Search</a>
            <a href="mybookings.html">My Bookings</a>
            ${isAdmin ? `<a href="dashboard.html" id="adminLink">Admin</a>` : ''}
          ` : ''}
          ${logoutHtml}
        </div>
      `;
      nav.setAttribute("data-upgraded", "true");
    }

    // 🌙 Global Theme Toggle injection
    if(!document.getElementById("themeBtn")) {
      const themeBtn = document.createElement("button");
      themeBtn.id = "themeBtn";
      themeBtn.innerHTML = "🌓";
      themeBtn.style.width = "auto";
      themeBtn.style.padding = "5px 10px";
      themeBtn.style.marginRight = "10px";
      themeBtn.style.marginLeft = "10px";
      themeBtn.style.background = "transparent";
      themeBtn.style.border = "1px solid rgba(255,255,255,0.3)";
      themeBtn.onclick = toggleTheme;

      const navDiv = nav.querySelector("div");
      if(navDiv) {
        const logoutBtn = navDiv.querySelector("button");
        if(logoutBtn) {
          navDiv.insertBefore(themeBtn, logoutBtn);
        } else {
          navDiv.appendChild(themeBtn);
        }
      }
    }
  }

  // 💬 GLOBAL SUPPORT CHATBOT INJECTION
  if (!document.getElementById("chatBox")) {
    const chatHTML = `
      <button id="chatBtn">💬</button>
      <div id="chatBox" class="chat-box">
        <div class="chat-header">
          Support ✈
          <div>
            <span onclick="toggleChat()" style="margin-right:10px;">—</span>
            <span onclick="toggleChat()">✖</span>
          </div>
        </div>
        <div id="chatMessages" class="chat-messages"></div>
        <div class="chat-input">
          <input type="text" id="userInput" placeholder="Please describe your issue briefly" />
          <button onclick="sendMessage()">Send</button>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', chatHTML);
    
    // Bind logic exactly as requested
    document.getElementById("chatBtn").onclick = toggleChat;
  }
});

function toggleTheme() {
  document.body.classList.toggle("light");
}

// ================================
// SUPPORT CHATBOT (UPGRADED)
// ================================

function getChatKey() {
  const cUser = JSON.parse(localStorage.getItem("currentUser"));
  return cUser ? "chatHistory_" + cUser.email : "chatHistory_guest";
}

let chatHistory = JSON.parse(localStorage.getItem(getChatKey())) || [];

function submitRating(stars) {
  addUser(stars + " Stars");
  const inputContainer = document.querySelector(".chat-input");
  const cUser = JSON.parse(localStorage.getItem("currentUser"));
  const isAdmin = cUser && cUser.email === "admin@gmail.com";

  if(inputContainer && !isAdmin) {
    inputContainer.innerHTML = `<button onclick="resetChat()" style="width:100%; background: #00c6ff; color: black; font-weight: bold; border-radius: 5px; margin: 0;">Start New Ticket</button>`;
  } else if (isAdmin) {
    addBot("Staff Interaction: Chat remains active.");
  }
  typing(() => {
    addBot("Thank you for your rating! Your request is currently queued.");
  });
}

function resetChat() {
  localStorage.removeItem(getChatKey());
  chatHistory = [];
  document.getElementById("chatMessages").innerHTML = "";
  
  const inputContainer = document.querySelector(".chat-input");
  if(inputContainer) {
    inputContainer.innerHTML = `
      <input type="text" id="userInput" placeholder="Please describe your issue briefly" />
      <button onclick="sendMessage()">Send</button>
    `;
  }
  startChat();
}

function toggleChat() {
  const chatBox = document.getElementById("chatBox");
  const chatMessages = document.getElementById("chatMessages");
  
  chatBox.classList.toggle("open");

  if (chatBox.classList.contains("open")) {
    chatMessages.innerHTML = "";
    loadChat();
    // Only start if history is truly empty
    if (chatHistory.length === 0) {
      startChat();
    } else {
      // Check if ticket was closed
      const lastMsg = chatHistory[chatHistory.length - 1];
      if(lastMsg && lastMsg.text.includes("Stars") && lastMsg.type === "user") {
        const inputContainer = document.querySelector(".chat-input");
        if(inputContainer) {
          inputContainer.innerHTML = `<button onclick="resetChat()" style="width:100%; background: #00c6ff; color: black; font-weight: bold; border-radius: 5px; margin: 0;">Start New Ticket</button>`;
        }
      }
    }
  }
}

function loadChat() {
  chatHistory = JSON.parse(localStorage.getItem(getChatKey())) || [];
  chatHistory.forEach(msg => {
    addMessage(msg.text, msg.type, false);
  });
}

function saveMessage(text, type) {
  chatHistory.push({ text, type });
  localStorage.setItem(getChatKey(), JSON.stringify(chatHistory));
}

function startChat() {
  addBot("Hi 👋 Welcome to Airline Support!");
  addBot("Please choose an option:");
  showOptions();
}

function showOptions() {
  const chatMessages = document.getElementById("chatMessages");
  const div = document.createElement("div");

  div.innerHTML = `
    <button onclick="selectOption('Flight')">✈ Flight</button>
    <button onclick="selectOption('Payment')">💳 Payment</button>
    <button onclick="selectOption('Refund')">💰 Refund</button>
  `;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function selectOption(option) {
  addUser(option);
  typing(() => {
    addBot("Please describe your issue related to " + option);
  });
}

function sendMessage() {
  const input = document.getElementById("userInput");
  const text = input.value.trim();

  if (!text) return;

  addUser(text);
  input.value = "";

  // TICKET PIPELINE TO ADMIN
  const cUser = JSON.parse(localStorage.getItem("currentUser")) || { email: "Guest" };
  let tickets = JSON.parse(localStorage.getItem("supportTickets")) || [];
  tickets.push({ id: Date.now(), email: cUser.email, query: text, status: "Open" });
  localStorage.setItem("supportTickets", JSON.stringify(tickets));

  typing(() => {
    addBot("Thank you for your patience.");
    addBot("Our support team will reach out within 24 hours.");
    addBot("📧 support@airline-demo.com");
    addBot("🚨 Emergency? Call: +91 98765 43210");
    showRating();
  });
}

function typing(callback) {
  const chatMessages = document.getElementById("chatMessages");
  const div = document.createElement("div");
  div.className = "bot";
  div.innerText = "Typing...";
  chatMessages.appendChild(div);

  chatMessages.scrollTop = chatMessages.scrollHeight;

  setTimeout(() => {
    div.remove();
    callback();
  }, 1200);
}

function addBot(msg) {
  addMessage(msg, "bot", true);
}

function addUser(msg) {
  addMessage(msg, "user", true);
}

function addMessage(msg, type, save = true) {
  const chatMessages = document.getElementById("chatMessages");
  const div = document.createElement("div");
  div.className = type;
  div.innerText = msg;

  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  if (save) saveMessage(msg, type);
}

function showRating() {
  const chatMessages = document.getElementById("chatMessages");
  const div = document.createElement("div");

  div.innerHTML = `
    <p style="margin-top:10px; color:#fff;">Rate our support:</p>
    <span style="font-size:20px; cursor:pointer;" onclick="rate(1)">⭐</span>
    <span style="font-size:20px; cursor:pointer;" onclick="rate(2)">⭐</span>
    <span style="font-size:20px; cursor:pointer;" onclick="rate(3)">⭐</span>
    <span style="font-size:20px; cursor:pointer;" onclick="rate(4)">⭐</span>
    <span style="font-size:20px; cursor:pointer;" onclick="rate(5)">⭐</span>
  `;

  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function rate(star) {
  addBot("Thanks for rating us " + star + " ⭐!");
}

// ================================
// FLIGHT NOTIFICATIONS ALERT
// ================================

function toggleNotif() {
  const content = document.getElementById("notifContent");
  if(content) {
    content.style.display = content.style.display === "block" ? "none" : "block";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const path = window.location.pathname;
  if(!path.includes("login.html") && !path.includes("signup.html")) {
    if(!document.getElementById("notificationsBoxWrapper")){
      const notifHTML = `
        <div class="notification-box" id="notificationsBoxWrapper">
          <div class="notif-header" onclick="toggleNotif()" style="cursor:pointer; font-weight:bold; font-size: 16px;">
            🔔 Notifications (<span id="notifCount">4</span>)
          </div>
          <div id="notifContent"></div>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', notifHTML);

      // Hide Notif During Payment globally parsed securely
      if (window.location.pathname.includes("payment")) {
        const notif = document.getElementById("notificationsBoxWrapper");
        if (notif) notif.style.display = "none";
      }

      const notifBox = document.getElementById("notifContent");
      const fakeNotifications = [
        "✈ Flight AI202 Chennai → Delhi is delayed by 30 mins",
        "⚠ Flight IND101 Bangalore → Mumbai cancelled due to weather",
        "✅ Flight EM305 Dubai → Chennai is on time",
        "🛫 Boarding started for Flight AI450 Gate A2"
      ];

      function loadNotifications() {
        if(!notifBox) return;
        fakeNotifications.forEach(n => {
          const div = document.createElement("div");
          div.className = "notification";
          div.innerText = n;
          notifBox.appendChild(div);
        });
      }
      
      loadNotifications();
    }
  }
});

window.addEventListener("load", () => {
  const l = document.getElementById("loader");
  if(l) l.style.display = "none";
});

function resetApp(){
  localStorage.clear();
  window.location = "login.html";
}

function logout(){
  localStorage.removeItem("userEmail");
  localStorage.removeItem("currentUser");
  localStorage.removeItem("role");
  window.location = "login.html";
}

function checkSession(){
  if(!localStorage.getItem("userEmail")){
    window.location = "login.html";
  }
}

function signup(){
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if(!name || !email || !password){ alert("Fill all fields"); return; }

  let users = JSON.parse(localStorage.getItem("users")) || [];

  if(users.find(u => u.email === email)){
    alert("Email already exists");
    return;
  }

  users.push({ name, email, password });
  localStorage.setItem("users", JSON.stringify(users));

  alert("Account created! Please login.");
  window.location = "login.html";
}

// LOGIN
function login() {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  // ✅ DEFAULT ADMIN (ALWAYS WORKS)
  if(email === "admin@gmail.com" && (password === "1234" || password === "admin123")){
    localStorage.setItem("userEmail", email);
    localStorage.setItem("currentUser", JSON.stringify({ email: email, name: "Admin" }));
    localStorage.setItem("role", "admin");
    window.location = "dashboard.html";
    return;
  }

  // ✅ NORMAL USERS
  let users = JSON.parse(localStorage.getItem("users")) || [];

  const user = users.find(u => u.email === email && u.password === password);

  if(!user){
    alert("Invalid login credentials.");
    return;
  }

  localStorage.setItem("userEmail", email);
  localStorage.setItem("currentUser", JSON.stringify({ email: email, name: user.name }));
  localStorage.setItem("role", "user");
  window.location = "search.html";
}
