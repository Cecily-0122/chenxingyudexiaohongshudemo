const sheet = document.querySelector("#lensSheet");
const openLens = document.querySelector("#openLens");
const itemPin = document.querySelector("#itemPin");
const generate = document.querySelector("#generate");
const backEdit = document.querySelector("#backEdit");
const profileStep = document.querySelector("#profileStep");
const resultStep = document.querySelector("#resultStep");
const saveAnalysis = document.querySelector("#saveAnalysis");
const followupInput = document.querySelector("#followupInput");
const askFollowup = document.querySelector("#askFollowup");
const followupAnswer = document.querySelector("#followupAnswer");
const quickAsks = document.querySelector(".quick-asks");
const commentDraft = document.querySelector("#commentDraft");
const commentCard = document.querySelector("#commentCard");
const commentText = document.querySelector("#commentText");
const copyComment = document.querySelector("#copyComment");
const goComment = document.querySelector("#goComment");
const toast = document.querySelector("#toast");

const verdict = document.querySelector("#verdict");
const score = document.querySelector("#score");
const whyText = document.querySelector("#whyText");
const scoreGrid = document.querySelector("#scoreGrid");
const insights = document.querySelector("#insights");
const tips = document.querySelector("#tips");
const concernChips = document.querySelector("#concernChips");
const evidenceQuotes = Array.from(document.querySelectorAll(".evidence blockquote"));

const fields = {
  concern: document.querySelector("#concern"),
};

function openSheet() {
  sheet.setAttribute("aria-hidden", "false");
}

function closeSheet() {
  sheet.setAttribute("aria-hidden", "true");
}

function showProfile() {
  profileStep.classList.add("active");
  resultStep.classList.remove("active");
}

function showResult() {
  profileStep.classList.remove("active");
  resultStep.classList.add("active");
}

function getProfileText() {
  const selected = getSelectedConcerns();
  const typedConcern = fields.concern.value.trim();
  const concerns = typedConcern ? [typedConcern, ...selected] : selected;
  return concerns.length ? concerns.join("、") : "裤长、胯线、厚薄";
}

function getSelectedConcerns() {
  return Array.from(concernChips.querySelectorAll("button.active")).map((node) => node.dataset.concern);
}

function buildResult() {
  const typedConcern = fields.concern.value.trim();
  const normalizedConcern = typedConcern.replace(/\s/g, "");
  const selected = getSelectedConcerns();
  const allConcerns = typedConcern ? [typedConcern, ...selected] : selected;
  let nextScore = 77;
  let nextVerdict = "可以继续种草，先确认裤长";
  const risk = ["本帖证据：有作者回复", "全站同款：已纳入", "低信息安利已降权"];
  const nextTips = [];
  const dimensionScores = {
    垂感: 88,
    硬度: 82,
    卡胯: 68,
    裤长: 62,
  };
  const nextEvidence = [
    "本帖评论：“是垂感那种嘛”——作者回复“裤子嘛，是垂感的”。",
    "本帖评论：“硬吗”——作者回复“个人感觉 不硬”。",
    "全站同款反馈：关于“低腰晴空蓝”的讨论里，裤长、浅色显胯、低腰卡不卡是最高频追问。",
  ];

  if (allConcerns.some((item) => item.includes("裤长"))) {
    nextScore += 2;
    dimensionScores.裤长 = 58;
    risk.unshift("裤长：同款追问集中");
    nextTips.push("优先看同款其他笔记里的上身图，确认是否要厚底鞋或卷边。");
  }

  if (allConcerns.some((item) => item.includes("卡胯") || item.includes("胯"))) {
    nextScore -= 4;
    dimensionScores.卡胯 = 60;
    risk.unshift("卡胯：证据不完全一致");
    nextTips.push("胯线问题不要只看一句“不卡”，可以追问侧面图和坐下后的松量。");
  }

  if (allConcerns.some((item) => item.includes("夏天") || item.includes("不闷"))) {
    nextScore += 3;
    dimensionScores.垂感 = 90;
    dimensionScores.硬度 = 85;
    risk.push("厚薄：有正向反馈");
    nextTips.push("关于厚薄，本帖“垂感”“不硬”的作者回复比单纯夸好看更有参考价值。");
  }

  if (allConcerns.some((item) => item.includes("显胖") || item.includes("显腿") || item.includes("显瘦") || item.includes("瘦")) || normalizedConcern.includes("显瘦不")) {
    nextVerdict = "显瘦有条件，重点看侧面实拍";
    nextScore -= 2;
    dimensionScores.卡胯 = Math.min(dimensionScores.卡胯, 58);
    risk.push("浅蓝：需看实拍光线");
    risk.unshift("显瘦：证据偏分散");
    nextEvidence[2] = "全站同款反馈：浅蓝低腰裤更吃光线和胯线；正面站姿显腿直，但侧面实拍更能判断是否显瘦。";
    nextTips.push("如果你问“显瘦不”，不要只看博主正面照，优先看同款视频里的走动、侧身、坐下画面。");
    nextTips.push("继续追问：有没有自然光无滤镜视频？胯线和大腿外侧会不会被浅蓝放大？");
  }

  if (allConcerns.some((item) => item.includes("视频") || item.includes("动态") || item.includes("走动")) || normalizedConcern.includes("想看视频")) {
    nextScore += 1;
    dimensionScores.垂感 = Math.max(dimensionScores.垂感, 86);
    risk.unshift("视频：建议补看");
    nextEvidence[1] = "全站同款反馈：静态图多集中在腰线和站姿，视频更适合判断垂感、裤脚堆积和走动时的胯线。";
    nextTips.push("你提到想看视频，建议优先筛“同款 + 视频/试穿/走路”笔记，而不是只看图文评论。");
    nextTips.push("可以让 AI 生成追问：宝宝有走动视频吗？想看裤脚和胯线动态效果。");
  }

  if (!nextTips.length) {
    nextTips.push("先看有具体条件的追问，比如裤长、穿着场景、面料体感，比“闭眼入”更值得信。");
    nextTips.push("如果本帖评论不够，就继续看全站同款笔记里的实穿反馈。");
  }

  nextScore = Math.round(Object.values(dimensionScores).reduce((sum, value) => sum + value, 0) / Object.values(dimensionScores).length);
  if (nextScore >= 82) nextVerdict = "比较适合继续看同款实穿";
  if (nextScore <= 68) nextVerdict = "先别冲，关键追问还不够";

  verdict.textContent = nextVerdict;
  score.textContent = nextScore;
  whyText.textContent = `按“${getProfileText()}”筛选后，垂感和硬度证据较强，卡胯与裤长仍需继续确认。总分为各维度平均值。`;
  const scorePill = document.querySelector(".score-ring");
  const scoreState = nextScore >= 80 ? "good" : nextScore >= 65 ? "mid" : "bad";
  scorePill.className = `score-ring ${scoreState}`;
  scorePill.style.setProperty("--score", `${nextScore}%`);

  scoreGrid.innerHTML = "";
  Object.entries(dimensionScores).forEach(([name, value]) => {
    const item = document.createElement("div");
    const state = value >= 80 ? "good" : value >= 65 ? "mid" : "bad";
    item.className = `score-row ${state}`;
    item.innerHTML = `<span>${name}</span><div><i style="width: ${value}%"></i></div><strong>${value}</strong>`;
    scoreGrid.appendChild(item);
  });

  insights.innerHTML = "";
  risk.slice(0, 6).forEach((item) => {
    const chip = document.createElement("span");
    chip.textContent = item;
    insights.appendChild(chip);
  });

  evidenceQuotes.forEach((quote, index) => {
    if (nextEvidence[index]) quote.textContent = nextEvidence[index];
  });

  tips.innerHTML = "";
  nextTips.slice(0, 4).forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    tips.appendChild(li);
  });
}

function answerFollowup(question) {
  const normalized = question.trim().replace(/\s/g, "");
  if (!normalized) return;

  let answer = "可以继续看全站同款反馈，优先找有具体条件的实穿笔记，比如身高、裤长、面料体感和动态视频。";

  if (normalized.includes("视频") || normalized.includes("动态") || normalized.includes("实穿")) {
    answer = "建议优先看视频：这条裤子的静态图容易被站姿和滤镜影响，视频更能判断走路时裤脚堆积、低腰胯线和垂感。可以追问博主：宝宝有自然光走动视频吗？";
  } else if (normalized.includes("160") || normalized.includes("裤长") || normalized.includes("改")) {
    answer = "裤长是这条的高频风险点。全站同款反馈里，160 以下更需要看厚底鞋、卷边或改裤长；建议继续筛“同款 + 160/小个子/裤长”笔记。";
  } else if (normalized.includes("胯") || normalized.includes("显胖") || normalized.includes("显瘦") || normalized.includes("瘦")) {
    answer = "显瘦要分正面和侧面看：本帖作者回复“不卡”，但浅蓝低腰对胯线比较敏感。建议补看侧面图、坐下图或动态视频，再判断大腿外侧会不会被放大。";
  } else if (normalized.includes("硬") || normalized.includes("垂")) {
    answer = "本帖里作者已经回复“是垂感的”“个人感觉不硬”，这两个信号比较有用；但舒适度仍建议看同款评论里的久坐反馈。";
  }

  followupAnswer.hidden = false;
  followupAnswer.textContent = answer;
  commentDraft.hidden = false;
  commentCard.hidden = true;
  commentDraft.textContent = "帮我写条评论问问";
}

openLens.addEventListener("click", openSheet);
itemPin.addEventListener("click", openSheet);
generate.addEventListener("click", () => {
  buildResult();
  showResult();
});
backEdit.addEventListener("click", showProfile);

saveAnalysis.addEventListener("click", () => {
  const saved = saveAnalysis.classList.toggle("saved");
  saveAnalysis.textContent = saved ? "已收藏分析" : "收藏这条分析";
  if (saved) {
    toast.hidden = false;
    window.clearTimeout(saveAnalysis.toastTimer);
    saveAnalysis.toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }
});

commentDraft.addEventListener("click", () => {
  const question = followupInput.value.trim() || "宝宝有侧面和走动视频吗？想看裤长和胯线实穿效果";
  commentText.textContent = `${question}～`;
  commentCard.hidden = false;
  commentDraft.hidden = true;
});

copyComment.addEventListener("click", () => {
  copyComment.textContent = "已复制";
});

goComment.addEventListener("click", () => {
  toast.hidden = false;
  toast.textContent = "已带着评论草稿回到原帖评论区。";
  window.clearTimeout(goComment.toastTimer);
  goComment.toastTimer = window.setTimeout(() => {
    toast.hidden = true;
    toast.textContent = "已保存到「我的种草记录」，之后可和其他同款对比。";
  }, 2600);
});

askFollowup.addEventListener("click", () => {
  answerFollowup(followupInput.value);
});

followupInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") answerFollowup(followupInput.value);
});

quickAsks.addEventListener("click", (event) => {
  const target = event.target.closest("button");
  if (!target) return;
  followupInput.value = target.dataset.question;
  answerFollowup(target.dataset.question);
});

concernChips.addEventListener("click", (event) => {
  const target = event.target.closest("button");
  if (!target) return;
  target.classList.toggle("active");
});

document.querySelectorAll("[data-close]").forEach((node) => {
  node.addEventListener("click", closeSheet);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeSheet();
});
