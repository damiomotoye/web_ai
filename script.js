let chatbotContainer, closeBtn, sendBtn, chatInput, chatMessages, chatIcon;

document.addEventListener("DOMContentLoaded", function () {
    console.log("attached listeners");
    chatbotContainer = document.getElementById("chatbot-container");
    closeBtn = document.getElementById("closeBtn");
    sendBtn = document.getElementById("sendBtn");
    chatInput = document.getElementById("chat-input");
    chatMessages = document.getElementById("chat-messages");
    chatIcon = document.getElementById("chat_icon"); 

    chatIcon.addEventListener("click", function() {
        chatbotContainer.classList.remove("hidden");
        chatIcon.style.display="none";
    });
    closeBtn.addEventListener("click",function(){
        chatbotContainer.classList.add("hidden");
        chatIcon.style.display="flex";
    });
    sendBtn.addEventListener("click", sendMessage);
    chatInput.addEventListener("keydown", function(e){
        if(e.key == "Enter") {
            e.preventDefault();
            sendMessage();
        }
    });
});

function sendMessage(){
    const userMessage = chatInput.value.trim();
    if(userMessage){
        appendMessage("user", userMessage);
        chatInput.value = "";
        getBotResponse(userMessage);
    }
}

function appendMessage(sender, message) {
    const messageElement = document.createElement("div");
    messageElement.classList.add("message", sender);
    messageElement.textContent = message;
    chatMessages.appendChild(messageElement);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function getBotResponse(userMessage) {
  try {
    const response = await fetch("http://localhost:3000/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: userMessage }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      appendMessage("bot", `Server error: ${data.error || response.statusText}`);
      return;
    }

    appendMessage("bot", data.text || "(empty response)");
  } catch (error) {
    console.error("An error has occurred", error);
    appendMessage("bot", "Network error: couldn't reach the server.");
  }
}
