document.addEventListener("DOMContentLoaded", () => {
  const chatForm = document.getElementById("chat-form");
  const userInput = document.getElementById("user-input");
  const chatBox = document.getElementById("chat-box");
  const conversation = [];

  function createMessage(text, sender) {
    const msgWrapper = document.createElement("div");
    msgWrapper.className = `flex w-full ${sender === "user" ? "justify-end" : "justify-start"} animate-fade-in`;

    const bubble = document.createElement("div");
    let bubbleClass = "max-w-[80%] px-4 py-2.5 rounded-2xl text-[15px] leading-relaxed break-words shadow-sm ";

    if (sender === "user") {
      bubbleClass += "bg-gradient-to-r from-lime-400 to-emerald-500 text-zinc-950 rounded-br-sm font-medium";
    } else {
      bubbleClass += "bg-zinc-800 text-zinc-100 rounded-bl-sm border border-zinc-700/50";
    }

    bubble.className = bubbleClass;
    bubble.textContent = text;

    msgWrapper.appendChild(bubble);
    chatBox.appendChild(msgWrapper);
    
    chatBox.scrollTop = chatBox.scrollHeight;

    return bubble;
  }

  createMessage(
    "Hai! Saya Hai Coach 💪 Personal trainer virtual kamu. Mau buat jadwal gym atau cari workout yang cocok hari ini?",
    "bot"
  );

  chatForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const message = userInput.value.trim();
    if (!message) return;

    createMessage(message, "user");
    conversation.push({ role: "user", text: message });
    userInput.value = "";

    const botBubble = createMessage("", "bot");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversation })
      });

      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let aiText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        aiText += chunk;
        
        botBubble.textContent = aiText;
        chatBox.scrollTop = chatBox.scrollHeight;
      }

      conversation.push({ role: "assistant", text: aiText });

    } catch (err) {
      console.error(err);
      botBubble.textContent = "Waduh, koneksi Hai Coach lagi agak ngadat nih. Coba lagi bentar ya bro/sis!";
    }
  });
});