// ========================
// DATA
// ========================

var allChats = JSON.parse(localStorage.getItem("allChats")) || [];
var currentChat = [];
var currentChatIndex = null;
var ctxTargetIndex = null;
var isTyping = false;

// ========================
// SEND MESSAGE
// ========================

function sendMessage() {
  if (isTyping) return;

  var input = document.getElementById("userInput");
  var text = input.value.trim();
  if (text === "") return;

  var welcome = document.getElementById("welcomeMsg");
  if (welcome) welcome.style.display = "none";

  var chatBox = document.getElementById("chatBox");

  addMessage(chatBox, "user", text);
  currentChat.push({ role: "user", content: text });
  input.value = "";

  isTyping = true;
  var botMsg = addTypingIndicator(chatBox);
  scrollDown(chatBox);

  callAI(currentChat, function(reply) {
    botMsg.innerHTML = "";
    botMsg.innerText = reply;
    isTyping = false;

    currentChat.push({ role: "assistant", content: reply });

    if (currentChatIndex === null) {
      allChats.push({ name: null, messages: currentChat });
      currentChatIndex = allChats.length - 1;
    }

    saveChats();
    renderChats();
    scrollDown(chatBox);
  });
}

// ========================
// CALL AI (PROXY)
// ========================

function callAI(chatHistory, callback) {
  var messages = [];
  for (var i = 0; i < chatHistory.length; i++) {
    var msg = chatHistory[i];
    messages.push({
      role: msg.role,
      content: msg.content || msg.text
    });
  }

  var xhr = new XMLHttpRequest();
  xhr.open("POST", "proxy.php", true);
  xhr.setRequestHeader("Content-Type", "application/json");

  xhr.onload = function() {
    if (xhr.status === 200) {
      try {
        var data = JSON.parse(xhr.responseText);
        if (data && data.content && data.content[0] && data.content[0].text) {
          callback(data.content[0].text);
        } else {
          callback("Something went wrong. Please try again.");
        }
      } catch (e) {
        callback("Could not read the AI response.");
      }
    } else {
      callback("Server error " + xhr.status + ". Please try again.");
    }
  };

  xhr.onerror = function() {
    callback("Could not reach the server. Check your connection.");
  };

  xhr.send(JSON.stringify({ messages: messages }));
}

// ========================
// ADD MESSAGE
// ========================

function addMessage(chatBox, role, text) {
  var row = document.createElement("div");
  row.className = "messageRow";
  if (role === "user") {
    row.className = "messageRow userRow";
  }

  var msg = document.createElement("div");
  if (role === "user") {
    msg.className = "message user";
  } else {
    msg.className = "message bot";
  }
  msg.innerText = text;

  row.appendChild(msg);
  chatBox.appendChild(row);
}

// ========================
// TYPING INDICATOR
// ========================

function addTypingIndicator(chatBox) {
  var row = document.createElement("div");
  row.className = "messageRow";

  var msg = document.createElement("div");
  msg.className = "message bot";

  var dots = document.createElement("div");
  dots.className = "typing-dots";

  for (var i = 0; i < 3; i++) {
    var span = document.createElement("span");
    dots.appendChild(span);
  }

  msg.appendChild(dots);
  row.appendChild(msg);
  chatBox.appendChild(row);

  return msg;
}

// ========================
// NEW CHAT
// ========================

function newChat() {
  if (isTyping) return;

  currentChat = [];
  currentChatIndex = null;

  var chatBox = document.getElementById("chatBox");
  chatBox.innerHTML = "";

  var welcome = document.createElement("div");
  welcome.id = "welcomeMsg";
  welcome.innerHTML = "<div id='welcomeIcon'>&#129302;</div><h2>Hey! I am Samarth AI</h2><p>Ask me anything. I am here to help.</p>";
  chatBox.appendChild(welcome);

  var items = document.querySelectorAll(".chatItem");
  for (var i = 0; i < items.length; i++) {
    items[i].classList.remove("active");
  }

  document.getElementById("userInput").focus();
}

// ========================
// SAVE
// ========================

function saveChats() {
  localStorage.setItem("allChats", JSON.stringify(allChats));
}

// ========================
// DELETE
// ========================

function deleteChat(index) {
  allChats.splice(index, 1);

  if (currentChatIndex === index) {
    currentChat = [];
    currentChatIndex = null;
    newChat();
  } else if (currentChatIndex > index) {
    currentChatIndex = currentChatIndex - 1;
  }

  saveChats();
  renderChats();
}

// ========================
// RENAME
// ========================

function renameChat(index) {
  var name = prompt("Enter new chat name:");
  if (!name || name.trim() === "") return;
  allChats[index].name = name.trim();
  saveChats();
  renderChats();
}

// ========================
// RENDER CHAT LIST
// ========================

function renderChats() {
  var chatList = document.getElementById("chatList");
  chatList.innerHTML = "";

  if (allChats.length === 0) {
    var empty = document.createElement("div");
    empty.style.cssText = "padding:10px 8px;font-size:12px;color:#7b7c9e";
    empty.innerText = "No chats yet. Start a conversation!";
    chatList.appendChild(empty);
    return;
  }

  for (var i = 0; i < allChats.length; i++) {
    (function(index) {
      var chat = allChats[index];

      var item = document.createElement("div");
      item.className = "chatItem";
      if (index === currentChatIndex) {
        item.className = "chatItem active";
      }

      var firstMsg = "";
      if (chat.messages && chat.messages[0]) {
        firstMsg = chat.messages[0].content || chat.messages[0].text || "";
      }
      if (firstMsg === "") firstMsg = "Chat " + (index + 1);

      var label = chat.name || (firstMsg.length > 28 ? firstMsg.slice(0, 28) + "..." : firstMsg);
      item.innerText = label;
      item.title = chat.name || firstMsg;

      item.onclick = function() { loadChat(index); };
      item.oncontextmenu = function(e) {
        e.preventDefault();
        showMenu(e.pageX, e.pageY, index);
      };

      chatList.appendChild(item);
    })(i);
  }
}

// ========================
// LOAD CHAT
// ========================

function loadChat(index) {
  currentChatIndex = index;
  currentChat = allChats[index].messages;

  var chatBox = document.getElementById("chatBox");
  chatBox.innerHTML = "";

  for (var i = 0; i < currentChat.length; i++) {
    var msg = currentChat[i];
    var role = msg.role === "assistant" ? "bot" : msg.role;
    addMessage(chatBox, role, msg.content || msg.text);
  }

  scrollDown(chatBox);

  var items = document.querySelectorAll(".chatItem");
  for (var j = 0; j < items.length; j++) {
    if (j === index) {
      items[j].className = "chatItem active";
    } else {
      items[j].className = "chatItem";
    }
  }
}

// ========================
// CONTEXT MENU
// ========================

function showMenu(x, y, index) {
  ctxTargetIndex = index;
  var menu = document.getElementById("contextMenu");
  menu.style.display = "block";
  menu.style.left = x + "px";
  menu.style.top = y + "px";
}

function ctxRename() {
  if (ctxTargetIndex !== null) renameChat(ctxTargetIndex);
  hideMenu();
}

function ctxDelete() {
  if (ctxTargetIndex !== null) deleteChat(ctxTargetIndex);
  hideMenu();
}

function hideMenu() {
  document.getElementById("contextMenu").style.display = "none";
  ctxTargetIndex = null;
}

document.addEventListener("click", hideMenu);
document.addEventListener("keydown", function(e) {
  if (e.key === "Escape") hideMenu();
});

// ========================
// SCROLL
// ========================

function scrollDown(el) {
  el.scrollTop = el.scrollHeight;
}

// ========================
// ENTER KEY
// ========================

document.getElementById("userInput").addEventListener("keydown", function(e) {
  if (e.key === "Enter") {
    e.preventDefault();
    sendMessage();
  }
});

// ========================
// START
// ========================

renderChats();
