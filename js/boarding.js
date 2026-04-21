function loadTicket(){

  const bookingStr = localStorage.getItem("latestBooking");
  if (!bookingStr) {
    alert("No active booking found. Please complete a payment.");
    window.location.href = "search.html";
    return;
  }

  const booking = JSON.parse(bookingStr);
  const container = document.getElementById("ticketsContainer");

  // Parse multi-passenger arrays securely rendering independent PDF ticket pages natively mapped via .ticket bindings
  const passengerList = Array.isArray(booking.passengers) ? booking.passengers : [booking.passengers];
  const seatList = Array.isArray(booking.seats) ? booking.seats : [booking.seats];

  passengerList.forEach((p, index) => {
    const pName = p.name || "Unknown Passenger";
    const pSeat = seatList[index] || "N/A";
    const pnrObj = "PNR: " + Math.random().toString(36).substring(2, 8).toUpperCase();
    
    const div = document.createElement("div");
    div.className = "ticket";
    // ✅ Add forced styling for PDF consistency
    div.style.background = "white";
    div.style.padding = "30px";
    div.style.borderRadius = "15px";
    div.style.width = "700px";
    div.style.margin = "20px auto";
    div.style.color = "black";
    div.style.boxShadow = "none"; 
    div.style.pageBreakAfter = "always"; // Each ticket on its own page if multi-passenger

    const flightDate = booking.date ? new Date(booking.date).toLocaleDateString() : new Date().toLocaleDateString();

    // Preserving the precise grid visual layout whilst dynamically executing multiple payloads!
    div.innerHTML = `
      <div class="ticket-header" style="background: linear-gradient(135deg, #0072ff, #00c6ff); color: white; padding: 25px; border-radius: 12px 12px 0 0; display:flex; justify-content: space-between; align-items:center; margin: -30px -30px 25px -30px;">
        <h2 style="margin:0; color: white; font-family: 'Poppins', sans-serif; font-weight: bold;">✈ AirBook</h2>
        <div style="text-align:right;">
          <p style="margin:0; font-size:12px; opacity: 0.9;">BOARDING PASS</p>
          <p style="margin:0; font-weight: bold; font-size: 1.3em; letter-spacing: 1px;">${pnrObj}</p>
        </div>
      </div>

      <div class="ticket-body" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; border-bottom: 2px dashed #eee; padding-bottom: 20px; margin-bottom: 20px;">
        <div style="border: 1px solid #f0f0f0; padding: 10px; border-radius: 8px;">
          <p style="margin:0; font-size:11px; color:#888;">Passenger Name</p>
          <h3 style="margin:5px 0 0 0; font-size: 16px;">${pName}</h3>
        </div>
        <div style="border: 1px solid #f0f0f0; padding: 10px; border-radius: 8px;">
          <p style="margin:0; font-size:11px; color:#888;">Date</p>
          <h3 style="margin:5px 0 0 0; font-size: 16px;">${flightDate}</h3>
        </div>
        <div style="border: 1px solid #f0f0f0; padding: 10px; border-radius: 8px;">
          <p style="margin:0; font-size:11px; color:#888;">Flight No.</p>
          <h3 style="margin:5px 0 0 0; font-size: 16px;">${booking.flight ? booking.flight.flightNo : "N/A"}</h3>
        </div>
        <div style="border: 1px solid #f0f0f0; padding: 10px; border-radius: 8px;">
          <p style="margin:0; font-size:11px; color:#888;">From</p>
          <h3 style="margin:5px 0 0 0; font-size: 16px;">${booking.flight ? booking.flight.from : "Unknown"}</h3>
        </div>
        <div style="border: 1px solid #f0f0f0; padding: 10px; border-radius: 8px;">
          <p style="margin:0; font-size:11px; color:#888;">To</p>
          <h3 style="margin:5px 0 0 0; font-size: 16px;">${booking.flight ? booking.flight.to : "Unknown"}</h3>
        </div>
        <div style="border: 1px solid #f0f0f0; padding: 10px; border-radius: 8px;">
          <p style="margin:0; font-size:11px; color:#888;">Gate</p>
          <h3 style="margin:5px 0 0 0; font-size: 16px; color: #ff416c;">A1</h3>
        </div>
        <div style="border: 1px solid #f0f0f0; padding: 10px; border-radius: 8px;">
          <p style="margin:0; font-size:11px; color:#888;">Boarding Time</p>
          <h3 style="margin:5px 0 0 0; font-size: 16px; color: #ff416c;">10:30 AM</h3>
        </div>
        <div style="border: 1px solid #f0f0f0; padding: 10px; border-radius: 8px;">
          <p style="margin:0; font-size:11px; color:#888;">Class</p>
          <h3 style="margin:5px 0 0 0; font-size: 16px;">Economy</h3>
        </div>
        <div style="border: 1px solid #f0f0f0; padding: 10px; border-radius: 8px;">
          <p style="margin:0; font-size:11px; color:#888;">Seat Room</p>
          <h3 style="margin:5px 0 0 0; font-size: 16px; color: #007bff;">${pSeat}</h3>
        </div>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #f9f9f9; padding-bottom: 15px; margin-bottom: 15px;">
        <div style="flex:1;">
          <p style="font-weight: bold; color: #007bff; font-size: 18px; margin: 0;">Have a great journey! ✈️</p>
          <p style="color: gray; font-size: 11px; margin-top: 5px;">Present this boarding pass and valid ID at the gate.</p>
        </div>
        <div class="qr-container" id="qr${index}" style="margin: 0;"></div>
      </div>

      <!-- OFFICIAL PARTNERS SECTION IN PDF -->
      <div style="background: #fdfdfd; padding: 12px; border-radius: 10px; border: 1px solid #eee;">
        <p style="font-size: 10px; font-weight: bold; color: #777; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px;">🤝 Travel Partners</p>
        <div style="display: flex; justify-content: space-between; gap: 8px;">
          <div style="font-size: 9px; color: #444; flex: 1; border-right: 1px solid #eee; padding-right: 5px;">
            <strong style="color:#007bff;">🚖 Sharbeshtaxies</strong><br>
            Airport pickup: +91 90000 11111
          </div>
          <div style="font-size: 9px; color: #444; flex: 1; border-right: 1px solid #eee; padding-right: 5px;">
            <strong style="color:#007bff;">🌍 Bala Travel Trips</strong><br>
            Tours: +91 90000 22222
          </div>
          <div style="font-size: 9px; color: #444; flex: 1;">
            <strong style="color:#007bff;">🏨 Charukesh Stay</strong><br>
            Rooms: +91 90000 33333
          </div>
        </div>
      </div>
    `;

    container.appendChild(div);

    new QRCode(document.getElementById(`qr${index}`), {
      text: booking.id + "-" + index,
      width: 80,
      height: 80
    });
  });

}

function downloadPDF(){
  const element = document.getElementById("ticketsContainer");

  const opt = {
    margin: 0,
    filename: "AirBook_BoardingPass.pdf",
    image: { type: 'jpeg', quality: 1.0 },
    html2canvas: { scale: 3, useCORS: true, letterRendering: true },
    jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
    pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
  };

  html2pdf().set(opt).from(element).save();
}

