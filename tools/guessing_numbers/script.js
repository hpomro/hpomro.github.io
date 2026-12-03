const MIN = 0;
const MAX = 65535;
const NON_NEGATIVE_INT_REGEX = /^(0|[1-9]\d*)$/;

let secretNumber = generateRandomIntInRange(MIN, MAX);
let questionCount = 0;

/**
 * min 以上 max 以下のランダムな整数を生成する
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function generateRandomIntInRange(min, max) {
  const span = max - min + 1;
  const array = new Uint16Array(1);
  crypto.getRandomValues(array);
  // 65535 の場合は span が 65536 なので array[0] そのまま 0〜65535 の一様乱数になる
  if (span === 65536) {
    return min + array[0];
  }
  return min + (array[0] % span);
}

/**
 * 単一の入力値が非負整数（0 〜 MAX）か判定する
 * @param {string} rawValue
 * @returns {boolean}
 */
function isNonNegativeIntInRange(rawValue) {
  const trimmed = rawValue.trim();
  if (!NON_NEGATIVE_INT_REGEX.test(trimmed)) {
    return false;
  }
  const num = Number(trimmed);
  return Number.isSafeInteger(num) && num >= MIN && num <= MAX;
}

/**
 * 入力値 m, n が以下の条件を満たすかどうかを判定する関数
 * - m は2以上の整数
 * - n は0以上m以下の整数
 * @param {string} m
 * @param {string} n
 * @returns {boolean}
 */
function check(m, n) {
  if (!isNonNegativeIntInRange(m) || !isNonNegativeIntInRange(n)) {
    return false;
  }
  const numM = Number(m.trim());
  const numN = Number(n.trim());
  return numM >= 2 && numN >= 0 && numN <= numM;
}

/**
 * 秘密の数を m で割った余りが n と一致するかを判定する関数
 * @param {number} m
 * @param {number} n
 * @returns {boolean}
 */
function answer(m, n) {
  return (secretNumber % m) === n;
}

function setBanner(stateClass, text, subText) {
  const banner = document.getElementById("result-banner");
  const resultText = document.getElementById("result-text");
  const resultSub = document.getElementById("result-sub");

  banner.className = `result-banner ${stateClass}`;
  resultText.textContent = text;
  resultSub.textContent = subText;
}

function clearHistoryAndInputs() {
  document.getElementById("input-m").value = "";
  document.getElementById("input-n").value = "";
  document.getElementById("input-guess").value = "";
  document.getElementById("history-list").innerHTML =
    '<li class="history-empty">まだ質問はありません。</li>';
}

function appendHistory(index, m, n, isYes) {
  const list = document.getElementById("history-list");
  const emptyItem = list.querySelector(".history-empty");
  if (emptyItem) {
    emptyItem.remove();
  }

  const li = document.createElement("li");
  li.className = `history-item ${isYes ? "is-yes" : "is-no"}`;

  const desc = document.createElement("span");
  desc.textContent = `#${index}：「${m} で割った余りは ${n}？」`;

  const badge = document.createElement("span");
  badge.className = "badge";
  badge.textContent = isYes ? "Yes" : "No";

  li.appendChild(desc);
  li.appendChild(badge);
  list.prepend(li);
}

function handleAsk() {
  const mInput = document.getElementById("input-m").value;
  const nInput = document.getElementById("input-n").value;

  if (!check(mInput, nInput)) {
    setBanner(
      "state-error",
      "m（2以上の整数）と、0以上m以下の整数 n を正しく入力してください。",
      `質問回数: ${questionCount}回`
    );
    return;
  }

  const m = Number(mInput.trim());
  const n = Number(nInput.trim());
  const isYes = answer(m, n);

  questionCount += 1;
  appendHistory(questionCount, m, n, isYes);

  if (isYes) {
    setBanner(
      "state-yes",
      "Yes",
      `質問回数: ${questionCount}回（秘密の数 % ${m} === ${n}）`
    );
  } else {
    setBanner(
      "state-no",
      "No",
      `質問回数: ${questionCount}回（秘密の数 % ${m} !== ${n}）`
    );
  }
}

function handleGuess() {
  const guessInput = document.getElementById("input-guess").value;

  if (!isNonNegativeIntInRange(guessInput)) {
    setBanner(
      "state-error",
      `答えには 0 〜 ${MAX} の非負整数を入力してください。`,
      `質問回数: ${questionCount}回`
    );
    return;
  }

  const guessValue = Number(guessInput.trim());
  const askedBeforeReset = questionCount;

  if (guessValue === secretNumber) {
    setBanner(
      "state-win",
      `質問回数 ${askedBeforeReset}回！`,
      `正解です！秘密の数は ${secretNumber} でした。「リセット」で次のゲームを始められます。`
    );
  } else {
    secretNumber = generateRandomIntInRange(MIN, MAX);
    questionCount = 0;
    clearHistoryAndInputs();

    setBanner(
      "state-fail",
      "失敗...",
      `入力した ${guessValue} は不正解でした。ゲームをリセットしました（質問回数: ${askedBeforeReset}回で終了）。`
    );
  }
}

function handleReset() {
  secretNumber = generateRandomIntInRange(MIN, MAX);
  questionCount = 0;
  clearHistoryAndInputs();

  setBanner(
    "state-neutral",
    "m と n を入力して質問してください",
    `新しい秘密の数を生成しました（0 〜 ${MAX}）`
  );
}

document.getElementById("ask-btn").addEventListener("click", handleAsk);
document.getElementById("guess-btn").addEventListener("click", handleGuess);
document.getElementById("reset-btn").addEventListener("click", handleReset);

["input-m", "input-n"].forEach((id) => {
  document.getElementById(id).addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      handleAsk();
    }
  });
});

document.getElementById("input-guess").addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    handleGuess();
  }
});
