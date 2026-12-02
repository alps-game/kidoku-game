const gameArea = document.getElementById("game-area");
const scoreEl = document.getElementById("score");
const lifeEl = document.getElementById("life");
const startScreen = document.getElementById("start-screen");
const gameoverScreen = document.getElementById("gameover-screen");
const finalScoreEl = document.getElementById("final-score");
const rankTextEl = document.getElementById("rank-text");

let score = 0;
let life = 3;
let isPlaying = false;
let spawnTimer = null;
let spawnInterval = 900; // 通知が出る間隔（ミリ秒）

// ダミーのメッセージ一覧（タップしたらアウト）
const trapMessages = [
  { sender: "上司", text: "今ちょっと時間ある？" },
  { sender: "元恋人", text: "元気にしてる？" },
  { sender: "知らない人", text: "あ" },
  { sender: "グループ", text: "飲み会の日程どうする？" },
  { sender: "先輩", text: "資料の修正お願い" },
  { sender: "母", text: "冷蔵庫のプリン食べた？" }
];

// ゲーム開始処理
function startGame() {
  score = 0;
  life = 3;
  spawnInterval = 900;
  isPlaying = true;
  updateStatus();

  // 画面上の古い通知をすべて消す
  document.querySelectorAll(".notification").forEach(el => el.remove());

  startScreen.classList.add("hidden");
  gameoverScreen.classList.add("hidden");

  scheduleNextNotification();
}

// 次の通知を出すスケジュール管理（徐々に速くなる）
function scheduleNextNotification() {
  if (!isPlaying) return;
  createNotification();
  spawnInterval = Math.max(320, spawnInterval - 12); // 最速0.32秒間隔まで加速
  spawnTimer = setTimeout(scheduleNextNotification, spawnInterval);
}

// 通知を生成する処理
function createNotification() {
  const isTarget = Math.random() < 0.45; // 45%の確率で正解の「了解！」が出る
  const notif = document.createElement("div");
  notif.className = "notification";

  // 画面内に収まるランダムな座標を計算
  const maxX = gameArea.clientWidth - 220;
  const maxY = gameArea.clientHeight - 90;
  const randomX = Math.max(10, Math.floor(Math.random() * maxX));
  const randomY = Math.max(10, Math.floor(Math.random() * maxY));

  notif.style.left = `${randomX}px`;
  notif.style.top = `${randomY}px`;

  if (isTarget) {
    notif.innerHTML = `
      <div class="notif-header"><span>友だち</span><span>たった今</span></div>
      <div class="notif-body">了解！</div>
      <div class="timer-bar"></div>
    `;

    // 2.2秒以内にタップしないと「既読スルー」でライフ減少
    const limitTime = 2200;
    const bar = notif.querySelector(".timer-bar");
    bar.style.transition = `width ${limitTime}ms linear`;
    setTimeout(() => { if (bar) bar.style.width = "0%"; }, 20);

    const missTimeout = setTimeout(() => {
      if (notif.parentNode && isPlaying) {
        notif.remove();
        damage();
      }
    }, limitTime);

    // 正解をタップしたとき
    notif.addEventListener("pointerdown", () => {
      if (!isPlaying) return;
      clearTimeout(missTimeout);
      notif.remove();
      score++;
      updateStatus();
    });

  } else {
    // トラップ通知
    const trap = trapMessages[Math.floor(Math.random() * trapMessages.length)];
    notif.innerHTML = `
      <div class="notif-header"><span>${trap.sender}</span><span>たった今</span></div>
      <div class="notif-body">${trap.text}</div>
    `;

    // トラップをタップしてしまったらダメージ
    notif.addEventListener("pointerdown", () => {
      if (!isPlaying) return;
      notif.remove();
      damage();
    });

    // 3秒経つと自然に消える（スルー成功）
    setTimeout(() => {
      if (notif.parentNode) notif.remove();
    }, 3000);
  }

  gameArea.appendChild(notif);
}

// ダメージ処理
function damage() {
  life--;
  updateStatus();
  // 画面を赤くフラッシュさせる演出
  gameArea.style.backgroundColor = "#e74c3c";
  setTimeout(() => { gameArea.style.backgroundColor = ""; }, 100);

  if (life <= 0) {
    endGame();
  }
}

// スコアとライフの表示更新
function updateStatus() {
  scoreEl.textContent = score;
  lifeEl.textContent = "❤️".repeat(Math.max(0, life));
}

// ゲームオーバー処理
function endGame() {
  isPlaying = false;
  clearTimeout(spawnTimer);
  finalScoreEl.textContent = score;

  // スコアに応じた称号
  if (score >= 40) rankTextEl.textContent = "称号：爆速レスの鬼";
  else if (score >= 20) rankTextEl.textContent = "称号：気配り上手な社会人";
  else if (score >= 10) rankTextEl.textContent = "称号：たまに既読無視する人";
  else rankTextEl.textContent = "称号：スマホを文鎮にしている人";

  gameoverScreen.classList.remove("hidden");
}

// X（旧Twitter）シェア機能
document.getElementById("share-btn").addEventListener("click", () => {
  const text = `増殖する「既読」スルー回避で【${score}件】返信しました！\n${rankTextEl.textContent}\n#既読スルー回避\n`;
  const url = encodeURIComponent(window.location.href);
  window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${url}`, "_blank");
});

document.getElementById("start-btn").addEventListener("click", startGame);
document.getElementById("retry-btn").addEventListener("click", startGame);