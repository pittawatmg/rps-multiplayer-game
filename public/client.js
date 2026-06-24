const socket = io();

const joinBox = document.getElementById("joinBox");
const gameBox = document.getElementById("gameBox");
const nameInput = document.getElementById("nameInput");
const roomInput = document.getElementById("roomInput");
const joinBtn = document.getElementById("joinBtn");
const roomCodeText = document.getElementById("roomCodeText");
const playersDiv = document.getElementById("players");
const resultDiv = document.getElementById("result");
const logDiv = document.getElementById("log");
const roundText = document.getElementById("roundText");

function addLog(text) {
  const line = document.createElement("div");
  line.textContent = text;
  logDiv.prepend(line);
}

joinBtn.addEventListener("click", () => {
  const name = nameInput.value.trim() || "Player";
  const roomCode = roomInput.value.trim().toUpperCase();

  socket.emit("joinRoom", { name, roomCode });
});

document.querySelectorAll("[data-choice]").forEach((btn) => {
  btn.addEventListener("click", () => {
    socket.emit("choose", btn.dataset.choice);
  });
});

socket.on("joined", ({ roomCode }) => {
  joinBox.classList.add("hidden");
  gameBox.classList.remove("hidden");
  roomCodeText.textContent = roomCode;
});

socket.on("roomUpdate", (room) => {
  roundText.textContent = `รอบที่ ${room.round}`;

  playersDiv.innerHTML = "";

  room.players.forEach((player) => {
    const div = document.createElement("div");
    div.className = "player";
    div.innerHTML = `<strong>${player.name}</strong><br>คะแนน: ${player.score}`;
    playersDiv.appendChild(div);
  });

  if (room.players.length === 1) {
    const div = document.createElement("div");
    div.className = "player";
    div.innerHTML = `<strong>รอผู้เล่นอีกคน...</strong><br>แชร์รหัสห้องให้เพื่อน`;
    playersDiv.appendChild(div);
  }
});

socket.on("message", (text) => {
  addLog(text);
});

socket.on("errorMessage", (text) => {
  alert(text);
});

socket.on("choiceStatus", ({ chosenCount, totalPlayers }) => {
  resultDiv.textContent = `เลือกแล้ว ${chosenCount}/${totalPlayers} คน`;
});

socket.on("roundResult", ({ text, choices, room }) => {
  resultDiv.innerHTML = `
    <div>${text}</div>
    <small>${choices[0].name}: ${choices[0].choice} | ${choices[1].name}: ${choices[1].choice}</small>
  `;

  playersDiv.innerHTML = "";
  room.players.forEach((player) => {
    const div = document.createElement("div");
    div.className = "player";
    div.innerHTML = `<strong>${player.name}</strong><br>คะแนน: ${player.score}`;
    playersDiv.appendChild(div);
  });
});