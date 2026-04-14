// STFMS Core App Logic - Mocking Supabase Realtime functionality
let simulatedAlertsAllowed = true;

function initSupabaseMock() {
    console.log("Connected to Real-time STFMS Server (Supabase Realtime Mock)");
    showToast("Supabase Realtime Sync active", "success");

    // Simulate incoming AI detected anomalies every 10 seconds
    setInterval(() => {
        if(!simulatedAlertsAllowed || window.location.href.includes("login.html")) return;
        
        const severities = ["high", "medium", "low"];
        const locations = ["Dwarka Circle", "Bytco Chowk", "Mumbai Naka", "CBS"];
        
        const alertData = {
            location: locations[Math.floor(Math.random() * locations.length)],
            severity: severities[Math.floor(Math.random() * severities.length)],
            message: "AI YOLOv8 detected congestion changes",
        };
        handleTrafficAlert(alertData);
    }, 10000);
}

function handleTrafficAlert(data) {
    if (window.updateMapFlow) {
        let colorHex = data.severity === "high" ? "#ff7b72" : data.severity === "medium" ? "#d29922" : "#3fb950";
        // Convert location name to polyline key
        let polyKey = "";
        if(data.location.includes("Dwarka") || data.location.includes("Bytco")) polyKey = "nashik_dwarka";
        else polyKey = "mumbainaka_cbs";
        
        window.updateMapFlow(polyKey, colorHex);
    }

    const alertsContainer = document.getElementById("realtime-alerts");
    if (alertsContainer) {
        const alertEl = document.createElement("div");
        alertEl.style.padding = "10px";
        alertEl.style.marginBottom = "8px";
        alertEl.style.borderRadius = "8px";
        alertEl.style.backgroundColor = data.severity === "high" ? "rgba(255, 123, 114, 0.1)" : "rgba(210, 153, 34, 0.1)";
        alertEl.style.borderLeft = "4px solid " + (data.severity === "high" ? "var(--accent-red)" : "var(--accent-yellow)");
        
        let timeString = new Date().toLocaleTimeString();
        alertEl.innerHTML = `<strong>[${timeString}] ${data.location}</strong><br>${data.message} <br><small>Level: ${data.severity.toUpperCase()}</small>`;
        alertsContainer.prepend(alertEl);
    }
}

function initChatbot() {
    const chatHeader = document.getElementById("chat-header-toggle");
    const chatWidget = document.getElementById("chatbot-widget");
    if (!chatWidget || !chatHeader) return;

    chatHeader.addEventListener("click", () => {
        chatWidget.classList.toggle("minimized");
    });

    const chatInput = document.getElementById("chat-input-field");
    const sendBtn = document.getElementById("send-btn");
    const chatBody = document.getElementById("chat-body");

    sendBtn.addEventListener("click", sendMessage);
    chatInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") sendMessage();
    });

    function sendMessage() {
        const msg = chatInput.value.trim();
        if (!msg) return;

        appendMessage("You", msg, "user");
        chatInput.value = "";

        // Refined NLP Guardrails
        setTimeout(() => {
            let response = "I only assist with Nashik traffic rules, app navigation, and current road status. Personal or non-traffic queries are blocked.";
            const lowerMsg = msg.toLowerCase();
            
            if (lowerMsg.includes("helmet") || lowerMsg.includes("fine") || lowerMsg.includes("rule")) {
                response = "Under the Motor Vehicle Act, helmet violations attract a fine of ₹500 - ₹1000.";
            } else if (lowerMsg.includes("signal") || lowerMsg.includes("red light")) {
                response = "Jumping a red signal may result in automatic challans via our ANPR cameras.";
            } else if (lowerMsg.includes("nashik") || lowerMsg.includes("congestion") || lowerMsg.includes("status") || lowerMsg.includes("traffic")) {
                response = "Live congestion data is streaming! Check the public dashboard map for flow statuses at Dwarka and CBS.";
            } else if (lowerMsg.includes("how to use") || lowerMsg.includes("app")) {
                response = "Use the map to view real-time flows. Green means clear, Amber is slow, Crimson is stop-and-go. Report issues using the form.";
            } 
            
            appendMessage("AI", response, "bot");
        }, 800);
    }

    function appendMessage(sender, text, type) {
        const m = document.createElement("div");
        m.className = `chat-msg ${type}`;
        m.innerHTML = `<strong>${sender}:</strong><br/>${text}`;
        chatBody.appendChild(m);
        chatBody.scrollTop = chatBody.scrollHeight;
    }
}

function showToast(message, type="info") {
    const toast = document.createElement("div");
    toast.style.position = "fixed";
    toast.style.bottom = "80px";
    toast.style.left = "20px";
    toast.style.padding = "10px 20px";
    toast.style.borderRadius = "8px";
    toast.style.color = "#fff";
    toast.style.background = type === "success" ? "var(--accent-green)" : type === "error" ? "var(--accent-red)" : "var(--accent-blue)";
    toast.style.zIndex = 9999;
    toast.style.boxShadow = "0 4px 12px rgba(0,0,0,0.5)";
    toast.innerText = message;
    
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}

document.addEventListener("DOMContentLoaded", () => {
    initSupabaseMock();
    initChatbot();

    // Hook up manual overrides
    document.querySelectorAll('.manual-override-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const intersection = e.target.getAttribute('data-intersection');
            const state = e.target.getAttribute('data-state');
            
            showToast(`Manual Override Confirmed: ${intersection} signals forced to ${state.toUpperCase()}`, "success");
            
            // Log the action to realtime simulation
            const alertsContainer = document.getElementById("realtime-alerts");
            if (alertsContainer) {
                const alertEl = document.createElement("div");
                alertEl.style.padding = "10px";
                alertEl.style.marginBottom = "8px";
                alertEl.style.borderRadius = "8px";
                alertEl.style.backgroundColor = "rgba(88, 166, 255, 0.1)";
                alertEl.style.borderLeft = "4px solid var(--accent-blue)";
                let timeString = new Date().toLocaleTimeString();
                alertEl.innerHTML = `<strong>[${timeString}] SYSTEM LOG</strong><br>Manual Override issued for ${intersection}: ${state.toUpperCase()}`;
                alertsContainer.prepend(alertEl);
            }
        });
    });
});
