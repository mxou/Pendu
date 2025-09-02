document.addEventListener("DOMContentLoaded", function () {
  const guess_trys = document.querySelector(".guess_trys");
  const trys_left_output = document.querySelector(".trys_left_output");
  const statut_output = document.querySelector(".statut_output");
  const guess_input = document.querySelector(".guess_input");
  const guess_button = document.querySelector(".guess_button");
  const output_container = document.querySelector(".output_container");
  const reload_button = document.querySelector(".reload_button");

  let wordToGuess = "";
  let wordsList = [];

  function randomIntFromInterval(min, max) {
    return Math.floor(Math.random() * (max - min + 1) + min);
  }

  fetch("./assets/words.json")
    .then((response) => response.json())
    .then((data) => {
      wordsList = data.mots;

      let n = randomIntFromInterval(0, wordsList.length - 1);
      wordToGuess = wordsList[n];
      initWordLength(wordToGuess);
    });

  reload_button.addEventListener("click", function () {
    location.reload();
  });

  const tried_letters = [];
  let trys_left = 10;

  trys_left_output.textContent = `Essais restants : ${trys_left}`;

  function normalizeLetter(letter) {
    return letter.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function compare(wordToGuess, lettre) {
    lettre = lettre.toLowerCase();
    guess_input.value = "";

    if (tried_letters.includes(lettre)) {
      statut_output.textContent = "Vous avez déjà essayé cette lettre !";
      return;
    }

    tried_letters.push(lettre);
    let found = false;

    for (let i = 0; i < wordToGuess.length; i++) {
      if (normalizeLetter(wordToGuess[i].toLowerCase()) === normalizeLetter(lettre)) {
        const letterElement = output_container.children[i];
        letterElement.textContent = lettre;
        letterElement.classList.add("filled", "revealed");
        found = true;
      }
    }

    guess_trys.textContent = `Lettres essayées : ${tried_letters.join(", ").toUpperCase()}`;

    if (!found) {
      check();
    } else {
      checkWin();
    }
  }

  function check() {
    trys_left -= 1;
    trys_left_output.textContent = `Essais restants : ${trys_left}`;

    if (trys_left === 0) {
      statut_output.textContent = `Perdu ! Le mot était : ${wordToGuess.toUpperCase()}`;
      statut_output.className = "statut_output lose";
      guess_button.disabled = true;
    } else {
      statut_output.textContent = "Cette lettre n'est pas dans le mot.";
    }
  }

  function checkWin() {
    const allRevealed = Array.from(output_container.children).every((el) => el.textContent !== "");
    if (allRevealed) {
      statut_output.textContent = `Bravo ! Vous avez trouvé le mot : ${wordToGuess.toUpperCase()}`;
      statut_output.className = "statut_output win";
      guess_button.disabled = true;
    } else {
      statut_output.textContent = "Bonne lettre ! Continuez...";
    }
  }

  function initWordLength(word) {
    word.split("").forEach(() => {
      const p = document.createElement("p");
      p.classList.add("guess_output");
      output_container.appendChild(p);
    });
  }

  initWordLength(wordToGuess);

  guess_button.addEventListener("click", function () {
    const input = guess_input.value.trim();
    if (input && /^[a-zA-Z]$/.test(input)) {
      compare(wordToGuess, input);
    }
  });

  guess_input.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      guess_button.click();
    }
  });
});
