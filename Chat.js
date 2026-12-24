
// =========================
// CHAT PAGE
// =========================

document.addEventListener("DOMContentLoaded", function () {

    // =========================
    // GET USER
    // =========================

    let user = null;

    try {
        const savedUser = localStorage.getItem("user");

        if (savedUser) {
            user = JSON.parse(savedUser);
        }
    } catch (error) {
        console.error("User data error:", error);
    }

    // =========================
    // LOGIN CHECK
    // =========================

    if (!user) {

    window.location.replace("Login.html");

    return;
}
    // =========================
    // USER DETAILS
    // =========================

    const userId = user.id;
    const userName = user.name || "Student";

    const sidebarUserName =
        document.getElementById("sidebarUserName");

    if (sidebarUserName) {
        sidebarUserName.textContent = userName;
    }

    // =========================
    // CONVERSATION ID
    // =========================

const storageKey = "conversation_id_" + userId;

// Always start with a fresh chat when Chat page opens
let conversationId = null;

    // =========================
    // ELEMENTS
    // =========================

    const chatMessages =
        document.getElementById("chatMessages");

    const chatInput =
        document.getElementById("chatInput");

    const sendBtn =
        document.getElementById("sendBtn");

    const newChatBtn =
        document.getElementById("newChatBtn");

    const previousChatsList =
        document.getElementById("previousChatsList");
    const previousChatsBtn =
        document.getElementById("previousChatsBtn");
    const historyArrow =
         document.getElementById("historyArrow");

    // =========================
    // ADD MESSAGE
    // =========================

    function addMessage(message, sender) {

        if (!chatMessages) return;

        const messageDiv =
            document.createElement("div");

        messageDiv.className =
            sender === "user"
                ? "message user-message"
                : "message ai-message";

        const avatar = document.createElement("div");
        avatar.className = "message-avatar";

        const icon = document.createElement("i");
        icon.className =
            sender === "user"
                ? "fa-solid fa-user"
                : "fa-solid fa-robot";

        avatar.appendChild(icon);

        const content = document.createElement("div");
        content.className = "message-content";

        const name = document.createElement("div");
        name.className = "message-name";
        name.textContent =
            sender === "user" ? "You" : "CollegeAI";

        const bubble = document.createElement("div");
        bubble.className = "message-bubble";
        bubble.textContent = message;

        content.appendChild(name);
        content.appendChild(bubble);

        messageDiv.appendChild(avatar);
        messageDiv.appendChild(content);

        chatMessages.appendChild(messageDiv);

        chatMessages.scrollTop =
            chatMessages.scrollHeight;
    }

    // =========================
    // WELCOME MESSAGE
    // =========================

    function showWelcomeMessage() {

    if (!chatMessages) return;

    // Keep chat area completely blank
    chatMessages.innerHTML = "";

}

    // =========================
    // LOAD CHAT HISTORY
    // =========================

    async function loadChatHistory() {

        if (!conversationId || !chatMessages) {
            return;
        }

        try {

            const params = new URLSearchParams({
                user_id: userId,
                conversation_id: conversationId
            });

            const response = await fetch(
                "http://127.0.0.1:5000/api/chat-history?" + params
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to load chat history."
                );
            }

            chatMessages.innerHTML = "";

            if (data.messages && data.messages.length > 0) {

                data.messages.forEach(function (item) {

                    addMessage(
                        item.message,
                        item.role === "user" ? "user" : "ai"
                    );

                });

            } else {
                showWelcomeMessage();
            }

        } catch (error) {

            console.error("LOAD CHAT HISTORY ERROR:", error);

        }
    }

    // =========================
    // LOAD PREVIOUS CONVERSATIONS
    // =========================

    async function loadConversations() {

        if (!previousChatsList) return;

        try {

            const response = await fetch(
                "http://127.0.0.1:5000/api/conversations?user_id=" +
                encodeURIComponent(userId)
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Unable to load conversations."
                );
            }

            previousChatsList.innerHTML = "";

            const conversations = data.conversations || [];

            if (conversations.length === 0) {

                const emptyMessage =
                    document.createElement("p");

                emptyMessage.className = "no-chats";
                emptyMessage.textContent = "No previous chats yet.";

                previousChatsList.appendChild(emptyMessage);

                return;
            }

            conversations.forEach(function (conversation) {

                const chatButton =
                    document.createElement("button");

                chatButton.type = "button";
                chatButton.className = "previous-chat-item";

                chatButton.textContent =
                    conversation.title || "New Chat";

                chatButton.dataset.conversationId =
                    conversation.conversation_id;

                if (
                    conversation.conversation_id === conversationId
                ) {
                    chatButton.classList.add("active-chat");
                }

                chatButton.addEventListener("click", function () {

                    openConversation(
                        conversation.conversation_id
                    );

                });

                previousChatsList.appendChild(chatButton);

            });

        } catch (error) {

            console.error("LOAD CONVERSATIONS ERROR:", error);

            previousChatsList.innerHTML = "";

            const errorMessage =
                document.createElement("p");

            errorMessage.className = "no-chats";
            errorMessage.textContent =
                "Unable to load previous chats.";

            previousChatsList.appendChild(errorMessage);
        }
    }
    
// =========================
// TOGGLE PREVIOUS CHATS
// =========================

if (previousChatsBtn && previousChatsList) {

    previousChatsBtn.addEventListener("click", async function () {

        const isHidden =
            previousChatsList.style.display === "none";

        if (isHidden) {

            previousChatsList.style.display = "block";

            await loadConversations();

            if (historyArrow) {
                historyArrow.classList.replace(
                    "fa-chevron-down",
                    "fa-chevron-up"
                );
            }

        } else {

            previousChatsList.style.display = "none";

            if (historyArrow) {
                historyArrow.classList.replace(
                    "fa-chevron-up",
                    "fa-chevron-down"
                );
            }

        }

    });

}

    // =========================
    // OPEN PREVIOUS CONVERSATION
    // =========================

    async function openConversation(id) {

        if (!id) return;

        conversationId = id;

        localStorage.setItem(storageKey, conversationId);

        await loadChatHistory();

        await loadConversations();
    }

    // =========================
    // START NEW CHAT
    // =========================

// =========================
// START NEW CHAT
// =========================

function startNewChat() {

    // Reset current conversation
    conversationId = null;

    // Remove saved conversation ID
    localStorage.removeItem(storageKey);

    // Clear previous messages
    if (chatMessages) {
        chatMessages.innerHTML = "";
    }

    // Clear input field
    if (chatInput) {
        chatInput.value = "";
        chatInput.focus();
    }

    // Close Previous Chats list
    if (previousChatsList) {
        previousChatsList.style.display = "none";
    }

    // Reset history arrow
    if (historyArrow) {
        historyArrow.classList.replace(
            "fa-chevron-up",
            "fa-chevron-down"
        );
    }

    // Refresh conversation list
    loadConversations();
}

// =========================
// NEW CHAT BUTTON EVENT
// =========================

if (newChatBtn) {

    newChatBtn.addEventListener("click", function (event) {

        event.preventDefault();

        startNewChat();

    });

}

    

    // =========================
    // SEND MESSAGE
    // =========================

    async function sendMessage() {

        if (!chatInput || !chatMessages) return;

        const message = chatInput.value.trim();

        if (!message) return;

        addMessage(message, "user");

        chatInput.value = "";

        const loadingId =
            "ai-loading-" + Date.now();

        const loadingDiv =
            document.createElement("div");

        loadingDiv.className = "message ai-message";
        loadingDiv.id = loadingId;

        loadingDiv.innerHTML = `
            <div class="message-avatar">
                <i class="fa-solid fa-robot"></i>
            </div>
            <div class="message-content">
                <div class="message-name">CollegeAI</div>
                <div class="message-bubble">Thinking... 🤖</div>
            </div>
        `;

        chatMessages.appendChild(loadingDiv);

        chatMessages.scrollTop =
            chatMessages.scrollHeight;

        try {

            const response = await fetch(
                "http://127.0.0.1:5000/api/chat",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        message: message,
                        user_id: userId,
                        conversation_id: conversationId
                    })
                }
            );

            if (!response.ok) {
                throw new Error(
                    "Server returned HTTP " + response.status
                );
            }

            const data = await response.json();

            // SAVE CONVERSATION ID

            if (data.conversation_id) {

                conversationId = data.conversation_id;

                localStorage.setItem(
                    storageKey,
                    conversationId
                );

            }

            // REMOVE THINKING MESSAGE

            const loadingMessage =
                document.getElementById(loadingId);

            if (loadingMessage) {
                loadingMessage.remove();
            }

            // AI RESPONSE

            if (data.success) {

                addMessage(data.message, "ai");

            } else {

                addMessage(
                    data.message ||
                    "Sorry, I could not process your question.",
                    "ai"
                );

            }

            // REFRESH PREVIOUS CHATS

            await loadConversations();

        } catch (error) {

            console.error("CHAT API ERROR:", error);

            const loadingMessage =
                document.getElementById(loadingId);

            if (loadingMessage) {
                loadingMessage.remove();
            }

            addMessage(
                "Sorry, I could not connect to CollegeAI server.",
                "ai"
            );

        }
    }

    // =========================
    // SEND BUTTON
    // =========================

    if (sendBtn) {
        sendBtn.addEventListener("click", sendMessage);
    }

    // =========================
    // ENTER KEY
    // =========================

    if (chatInput) {

        chatInput.addEventListener("keydown", function (event) {

            if (
                event.key === "Enter" &&
                !event.shiftKey
            ) {
                event.preventDefault();
                sendMessage();
            }

        });

    }

    // =========================
    // QUICK QUESTIONS
    // =========================

    const quickButtons =
        document.querySelectorAll(".quick-buttons button");

    quickButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            const question = button.dataset.question;

            if (question && chatInput) {
                chatInput.value = question;
                sendMessage();
            }

        });

    });

    // =========================
    // DASHBOARD QUESTION
    // =========================

    const savedQuestion =
        localStorage.getItem("chatQuestion");

    if (savedQuestion && chatInput) {

        chatInput.value = savedQuestion;

        localStorage.removeItem("chatQuestion");

    }

    // =========================
    // LOGOUT
    // =========================

    const logoutBtn =
        document.getElementById("logoutBtn");

    if (logoutBtn) {

        logoutBtn.addEventListener("click", function (event) {

            event.preventDefault();

            const confirmLogout =
                confirm("Are you sure you want to logout?");

            if (!confirmLogout) return;

            localStorage.removeItem("user");
            localStorage.removeItem("isLoggedIn");
            localStorage.removeItem("chatQuestion");

            window.location.replace("Login.html");

        });

    }

 //========================
// INITIAL LOAD
// =========================

conversationId = null;

// Do not automatically open old conversation
showWelcomeMessage();

// Keep Previous Chats closed initially
if (previousChatsList) {
    previousChatsList.style.display = "none";
}

if (chatInput) {
    chatInput.value = "";
}
});
// ========================================
// PREVENT ACCESS AFTER LOGOUT
// ========================================

window.addEventListener("pageshow", function (event) {

    const savedUser = localStorage.getItem("user");

    if (!savedUser) {

        window.location.replace("Login.html");

    }

});
