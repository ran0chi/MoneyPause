
const home = document.getElementById("home");
const question = document.getElementById("question");
const result = document.getElementById("result");

const startButton = document.getElementById("startButton");
const checkForm = document.getElementById("checkForm");
const restartButton = document.getElementById("restartButton");

const riskLevel = document.getElementById("riskLevel");
const advice = document.getElementById("advice");
const reasonText = document.getElementById("reasonText");
const amountText = document.getElementById("amountText");

const timerArea = document.getElementById("timerArea");
const timerDisplay = document.getElementById("timer");
const timerButton = document.getElementById("timerButton");

let timerInterval = null;
let remainingSeconds = 15 * 60;

// 画面を切り替える
function showScreen(screen) {
  home.classList.add("hidden");
  question.classList.add("hidden");
  result.classList.add("hidden");

  screen.classList.remove("hidden");
}

// 相談開始
startButton.addEventListener("click", () => {
  showScreen(question);
});

// リスク判定
function judgeRisk(data) {
  let score = 0;

  // 用途による判定
  if (data.purpose === "entertainment") score += 3;
  if (data.purpose === "shopping") score += 2;
  if (data.purpose === "other") score += 1;

  // 酔い具合による判定
  score += Number(data.drinking) * 2;

  // 延期できるのに今使おうとしている場合
  if (data.postpone === "yes") score += 2;
  if (data.postpone === "unknown") score += 1;

  // 金額による判定
  if (data.amount >= 30000) score += 3;
  else if (data.amount >= 10000) score += 2;
  else if (data.amount >= 5000) score += 1;

  // 緊急性による調整
  if (data.urgency === "0") score -= 2;
  if (data.urgency === "2") score += 1;

  // 緊急の生活費や帰宅費用は一律に高リスクにしない
  const essentialPurposes = [
    "transport",
    "food",
    "bill"
  ];

  if (essentialPurposes.includes(data.purpose)) {
    score -= 3;
  }

  score = Math.max(0, score);

  if (score >= 9) {
    return "HIGH";
  }

  if (score >= 4) {
    return "MEDIUM";
  }

  return "LOW";
}

// 判定結果に応じた助言
function getAdvice(level, data) {
  if (level === "HIGH") {
    return "今は大きな判断をしないことをおすすめします。特に娯楽や追加の飲酒など、明日でも問題ない支出は翌日まで保留しましょう。";
  }

  if (level === "MEDIUM") {
    return "少し立ち止まりましょう。今すぐ資金を動かす必要があるか、15分後にも同じ判断をするか考えてみてください。";
  }

  if (
    data.purpose === "transport" ||
    data.purpose === "food" ||
    data.purpose === "bill"
  ) {
    return "必要な支出の可能性があります。目的に必要な最低限の金額に絞り、帰宅や生活の安全を優先しましょう。";
  }

  return "現時点では比較的リスクが低い判定です。それでも、予定していた金額と必要性をもう一度確認しましょう。";
}

// フォーム送信時
checkForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = {
    purpose: document.getElementById("purpose").value,
    amount: Number(document.getElementById("amount").value),
    drinking: document.getElementById("drinking").value,
    urgency: document.getElementById("urgency").value,
    postpone: document.getElementById("postpone").value,
    reason: document.getElementById("reason").value
  };

  if (
    !Number.isFinite(data.amount) ||
    data.amount <= 0
  ) {
    alert("金額を正しく入力してください。");
    return;
  }

  const level = judgeRisk(data);

  // 判定結果を表示
  riskLevel.textContent = level;
  riskLevel.className = "risk";

  if (level === "LOW") {
    riskLevel.classList.add("risk-low");
  } else if (level === "MEDIUM") {
    riskLevel.classList.add("risk-medium");
  } else {
    riskLevel.classList.add("risk-high");
  }

  advice.textContent = getAdvice(level, data);
  reasonText.textContent = "用途・理由：" + data.reason;
  amountText.textContent =
    "希望金額：" + data.amount.toLocaleString("ja-JP") + "円";

  // HIGH / MEDIUMなら冷却時間を表示
  if (level !== "LOW") {
    timerArea.classList.remove("hidden");
  } else {
    timerArea.classList.add("hidden");
  }

  showScreen(result);
});

// タイマー表示
function updateTimer() {
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;

  timerDisplay.textContent =
    String(minutes).padStart(2, "0") +
    ":" +
    String(seconds).padStart(2, "0");
}

// 15分タイマー開始
timerButton.addEventListener("click", () => {
  if (timerInterval !== null) return;

  remainingSeconds = 15 * 60;
  updateTimer();

  timerButton.disabled = true;
  timerButton.textContent = "冷却中...";

  timerInterval = setInterval(() => {
    remainingSeconds--;
    updateTimer();

    if (remainingSeconds <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;

      timerButton.disabled = false;
      timerButton.textContent = "もう一度15分待つ";

      alert("15分経過しました。もう一度、使う必要性を考えてみましょう。");
    }
  }, 1000);
});

// 最初に戻る
restartButton.addEventListener("click", () => {
  if (timerInterval !== null) {
    clearInterval(timerInterval);
    timerInterval = null;
  }

  remainingSeconds = 15 * 60;
  updateTimer();

  timerButton.disabled = false;
  timerButton.textContent = "15分の冷却を開始";

  checkForm.reset();
  timerArea.classList.add("hidden");

  showScreen(home);
});

