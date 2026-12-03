const MIN = 0;
const MAX = Number.MAX_SAFE_INTEGER; // 9007199254740991

let secretNumber = generateRandomSafeInteger(MIN, MAX);
let questionCount = 0;

/**
 * MIN 以上 MAX 以下のランダムな安全整数を生成する
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function generateRandomSafeInteger(min, max) {
  // 0 〜 2^53 - 1 の範囲を一様に生成するため、53ビット乱数（0 〜 9007199254740991）を作る
  // 上位21ビットを捨てて53ビットに収める
  const randomBytes = new Uint8Array(8);
  crypto.getRandomValues(randomBytes);

  let value = 0;
  for (let i = 0; i < randomBytes.length; i++) {
    value = value * 256 + randomBytes[i];
  }

  // 64ビット整数相当の値から下位53ビット相当の範囲へ丸める
  const fiftyThreeBitMax = Number.MAX_SAFE_INTEGER + 1; // 2^53
  const candidate = Math.floor((value / (256 ** 8)) * fiftyThreeBitMax);

  if (candidate < min || candidate > max || !Number.isSafeInteger(candidate)) {
    return min;
  }
  return candidate;
}

/**
 * 入力値 m, n が以下の条件を満たすかどうかを判定する関数
 * - m は2以上の安全整数
 * - n は0以上m以下の安全整数
 * @param {string} m
 * @param {string} n
 * @returns {boolean}
 */
function check(m, n) {
  const nonNegativeIntRegex = /^(0|[1-9]\d*)$/;
  const trimmedM = m.trim();
  const trimmedN = n.trim();

  if (!nonNegativeIntRegex.test(trimmedM) || !nonNegativeIntRegex.test(trimmedN)) {
    return false;
  }

  const numM = Number(trimmedM);
  const numN = Number(trimmedN);

  if (!Number.isSafeInteger(numM) || !Number.isSafeInteger(numN)) {
    return false;
  }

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
      "m（2以上の安全整数（オーバーフローしない範囲））と、0以上m以下の整数 n を正しく入力してください。",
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

function handleReset() {
  secretNumber = generateRandomSafeInteger(MIN, MAX);
  questionCount = 0;

  document.getElementById("input-m").value = "";
  document.getElementById("input-n").value = "";
  document.getElementById("history-list").innerHTML =
    '<li class="history-empty">まだ質問はありません。</li>';

  setBanner(
    "state-neutral",
    "m と n を入力して質問してください",
    "新しい秘密の数を生成しました（0 〜 Number.MAX_SAFE_INTEGER）"
  );
}

document.getElementById("ask-btn").addEventListener("click", handleAsk);
document.getElementById("reset-btn").addEventListener("click", handleReset);

["input-m", "input-n"].forEach((id) => {
  document.getElementById(id).addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      handleAsk();
    }
  });
});
