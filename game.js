const choices = {
  rock: { label: "Rock", hand: "✊" },
  paper: { label: "Paper", hand: "✋" },
  scissors: { label: "Scissors", hand: "✌️" },
};

const choiceOrder = Object.keys(choices);
const choiceButtons = [...document.querySelectorAll(".choice-button")];
const playerHand = document.querySelector("#player-hand");
const computerHand = document.querySelector("#computer-hand");
const playerCaption = document.querySelector("#player-caption");
const computerCaption = document.querySelector("#computer-caption");
const resultMessage = document.querySelector(".round-message");
const resultTitle = document.querySelector("#result-title");
const resultDetail = document.querySelector("#result-detail");
const roundLabel = document.querySelector("#round-label");
const playerScore = document.querySelector("#player-score");
const computerScore = document.querySelector("#computer-score");
const replayButton = document.querySelector("#replay-button");
const resetButton = document.querySelector("#reset-button");

let scores = { player: 0, computer: 0 };
let rounds = 0;
let lastPlayerChoice = null;
let roundTimer = null;

function chooseComputerMove() {
  return choiceOrder[Math.floor(Math.random() * choiceOrder.length)];
}

function setChoicesDisabled(disabled) {
  choiceButtons.forEach((button) => {
    button.disabled = disabled;
  });
}

function clearResultStyle() {
  resultMessage.classList.remove("is-win", "is-loss");
}

function playRound(playerChoice) {
  if (roundTimer !== null) {
    window.clearTimeout(roundTimer);
  }

  const computerChoice = chooseComputerMove();
  lastPlayerChoice = playerChoice;
  setChoicesDisabled(true);
  replayButton.hidden = true;
  clearResultStyle();

  playerHand.textContent = choices[playerChoice].hand;
  playerCaption.textContent = choices[playerChoice].label;
  computerHand.textContent = "…";
  computerCaption.textContent = "Thinking";
  computerHand.classList.add("thinking");
  playerHand.classList.remove("reveal");

  resultTitle.textContent = "Here we go…";
  resultDetail.textContent = "The computer is making its move.";

  roundTimer = window.setTimeout(() => {
    roundTimer = null;
    rounds += 1;
    roundLabel.textContent = `ROUND ${String(rounds).padStart(2, "0")}`;

    computerHand.classList.remove("thinking");
    computerHand.textContent = choices[computerChoice].hand;
    computerHand.classList.remove("reveal");
    playerHand.classList.add("reveal");
    computerHand.classList.add("reveal");
    computerCaption.textContent = choices[computerChoice].label;

    const playerIndex = choiceOrder.indexOf(playerChoice);
    const computerIndex = choiceOrder.indexOf(computerChoice);
    const difference = (playerIndex - computerIndex + choiceOrder.length) % choiceOrder.length;

    if (difference === 0) {
      resultTitle.textContent = "A perfect tie.";
      resultDetail.textContent = `You both picked ${choices[playerChoice].label.toLowerCase()}.`;
    } else if (difference === 1) {
      scores.player += 1;
      resultMessage.classList.add("is-win");
      resultTitle.textContent = "Nice one. You win!";
      resultDetail.textContent = `${choices[playerChoice].label} beats ${choices[computerChoice].label.toLowerCase()}.`;
    } else {
      scores.computer += 1;
      resultMessage.classList.add("is-loss");
      resultTitle.textContent = "Oof. Computer wins.";
      resultDetail.textContent = `${choices[computerChoice].label} beats ${choices[playerChoice].label.toLowerCase()}.`;
    }

    playerScore.textContent = String(scores.player);
    computerScore.textContent = String(scores.computer);
    setChoicesDisabled(false);
    replayButton.hidden = false;
  }, 650);
}

function resetGame() {
  if (roundTimer !== null) {
    window.clearTimeout(roundTimer);
    roundTimer = null;
  }

  scores = { player: 0, computer: 0 };
  rounds = 0;
  lastPlayerChoice = null;
  playerScore.textContent = "0";
  computerScore.textContent = "0";
  roundLabel.textContent = "ROUND 01";
  playerHand.textContent = "✊";
  computerHand.textContent = "?";
  playerCaption.textContent = "Pick your move";
  computerCaption.textContent = "Waiting on you";
  resultTitle.textContent = "Make your move";
  resultDetail.textContent = "First instinct. No overthinking.";
  computerHand.classList.remove("thinking", "reveal");
  playerHand.classList.remove("reveal");
  replayButton.hidden = true;
  setChoicesDisabled(false);
  clearResultStyle();
}

choiceButtons.forEach((button) => {
  button.addEventListener("click", () => playRound(button.dataset.choice));
});

document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;

  const keyChoices = { "1": "rock", "2": "paper", "3": "scissors" };
  const choice = keyChoices[event.key];
  if (choice && !choiceButtons[0].disabled) {
    playRound(choice);
  }
});

replayButton.addEventListener("click", () => {
  if (lastPlayerChoice) playRound(lastPlayerChoice);
});

resetButton.addEventListener("click", resetGame);
