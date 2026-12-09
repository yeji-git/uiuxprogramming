const SITE_NAME = "게임 수집가";

function createText(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

// 1. 반응형 탐색 & 현재 위치(aria-current="location") & 탭 제목 동기화
const navLinks = [...document.querySelectorAll(".main-nav a")];
const menuToggle = document.querySelector("#menuToggle");
const mainNav = document.querySelector("#mainNav");

function setMenuOpen(open, restoreFocus = false) {
  if (!mainNav || !menuToggle) return;
  mainNav.classList.toggle("is-open", open);
  menuToggle.textContent = open ? "메뉴 닫기" : "메뉴 열기";
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  if (!open && restoreFocus) {
    menuToggle.focus();
  }
}

function updateCurrentNav(activeLink) {
  const matched =
    activeLink ||
    navLinks.find((link) => link.getAttribute("href") === location.hash) ||
    navLinks[0];

  navLinks.forEach((link) => {
    const isCurrent = link === matched;
    link.classList.toggle("is-current", isCurrent);
    if (isCurrent) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  const currentLink = document.querySelector(
    '.main-nav a[aria-current="location"]',
  );
  const pageName = currentLink ? currentLink.textContent.trim() : "홈";
  document.title = `${pageName} | ${SITE_NAME}`;
}

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    updateCurrentNav(link);
    if (mainNav?.classList.contains("is-open")) {
      setMenuOpen(false, false);
    }
  });
});

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const nextOpen = !mainNav.classList.contains("is-open");
    setMenuOpen(nextOpen, false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !mainNav.classList.contains("is-open"))
      return;
    setMenuOpen(false, true);
  });
}

window.addEventListener("hashchange", () => updateCurrentNav());
updateCurrentNav();

// 2. 오늘의 추천 폼
const recommendForm = document.querySelector(".recommend-form");
const recommendResult = document.querySelector("#recommendResult");

const genreRecommendations = {
  rpg: "발더스 게이트 3, 위쳐 3",
  action: "하데스, 세키로",
  simulation: "스타듀 밸리, 데이브 더 다이버",
};

const sessionLabels = {
  short: "30분 가볍게",
  medium: "1~2시간 집중",
  long: "주말 몰입",
};

if (recommendForm && recommendResult) {
  recommendForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const checked = [
      ...recommendForm.querySelectorAll('input[name="genre"]:checked'),
    ];
    const sessionInput = recommendForm.querySelector(
      'input[name="session"]:checked',
    );
    const sessionText = sessionLabels[sessionInput?.value || "medium"];

    if (checked.length === 0) {
      recommendResult.textContent =
        "선택된 장르가 없습니다. RPG, 액션, 시뮬레이션 중 하나 이상을 선택해 주세요.";
      return;
    }

    const picked = checked
      .map((input) => genreRecommendations[input.value])
      .filter(Boolean)
      .join(", ");

    recommendResult.textContent = `[${sessionText}] 추천작: ${picked}`;
  });
}

// 3. 저장된 게임 데이터, 카드 생성 함수(createGameCard), 필터 및 상태 전환
const libraryList = document.querySelector("#libraryList");
const libraryMessage = document.querySelector("#libraryMessage");
const filterButtons = [...document.querySelectorAll(".filter-button")];
const emptyLibraryState = document.querySelector("#emptyLibraryState");
const emptyLibraryText = document.querySelector("#emptyLibraryText");
const emptyLibraryAction = document.querySelector("#emptyLibraryAction");

const totalGamesCountEl = document.querySelector("#totalGamesCount");
const playingGamesCountEl = document.querySelector("#playingGamesCount");
const completedGamesCountEl = document.querySelector("#completedGamesCount");

const baseTotalGames = 124;
const basePlayingCount = 5;
const baseCompletedCount = 42;
let currentFilter = "all";

let games = [
  {
    id: "game-stardew",
    title: "스타듀 밸리",
    genre: "시뮬레이션 / 인디",
    cancelled: false,
    createdAt: "2026-09-12T10:00:00.000Z",
  },
  {
    id: "game-hades",
    title: "하데스",
    genre: "액션 / 로그라이크",
    cancelled: true,
    createdAt: "2026-08-24T14:30:00.000Z",
  },
  {
    id: "game-bg3",
    title: "발더스 게이트 3",
    genre: "RPG",
    cancelled: false,
    createdAt: "2026-10-02T09:15:00.000Z",
  },
];

function syncStatsDisplay() {
  const addedCount = games.length - 3;
  const activeCount = games.filter((g) => !g.cancelled).length;
  const cancelledCount = games.filter((g) => g.cancelled).length;

  if (totalGamesCountEl) {
    totalGamesCountEl.textContent = `${baseTotalGames + Math.max(0, addedCount)}개`;
  }
  if (playingGamesCountEl) {
    playingGamesCountEl.textContent = `${Math.max(0, basePlayingCount + activeCount - 2)}개`;
  }
  if (completedGamesCountEl) {
    completedGamesCountEl.textContent = `${Math.max(0, baseCompletedCount + cancelledCount - 1)}개`;
  }
}

function getVisibleGames() {
  return games.filter((game) => {
    if (currentFilter === "playing") return !game.cancelled;
    if (currentFilter === "completed") return game.cancelled;
    return true;
  });
}

function createGameCard(game) {
  const card = document.createElement("li");
  card.className = game.cancelled ? "plan-card is-cancelled" : "plan-card";
  card.dataset.id = game.id;

  const top = createText("div", "plan-card-top");
  const stateBadge = createText(
    "span",
    "plan-state",
    game.cancelled ? "완결 · 보관됨" : "플레이 중",
  );
  top.append(stateBadge);

  const date = new Date(game.createdAt);
  if (!Number.isNaN(date.getTime())) {
    const formattedDate = new Intl.DateTimeFormat("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(date);
    const timeEl = createText("time", "plan-date", formattedDate);
    timeEl.dateTime = date.toISOString();
    top.append(timeEl);
  }

  const icon = createText("span", "plan-card-icon", game.cancelled ? "✓" : "▶");
  icon.setAttribute("aria-hidden", "true");

  const titleEl = createText("h3", "plan-title", game.title);
  const metaEl = createText(
    "p",
    "plan-meta",
    `장르: ${game.genre} · 상태: ${game.cancelled ? "완결" : "플레이 중"}`,
  );

  const actions = createText("div", "plan-actions");

  const toggleButton = createText(
    "button",
    "button button-primary",
    game.cancelled ? "플레이 중으로 되돌리기" : "완결로 변경",
  );
  toggleButton.type = "button";
  toggleButton.dataset.action = "toggle";
  toggleButton.dataset.id = game.id;
  toggleButton.setAttribute(
    "aria-label",
    `${game.title} 상태를 ${game.cancelled ? "플레이 중" : "완결"}으로 변경`,
  );

  const removeButton = createText(
    "button",
    "button button-text",
    "목록에서 제거",
  );
  removeButton.type = "button";
  removeButton.dataset.action = "remove";
  removeButton.dataset.id = game.id;
  removeButton.setAttribute("aria-label", `${game.title} 서재 목록에서 제거`);

  actions.append(toggleButton, removeButton);
  card.append(top, icon, titleEl, metaEl, actions);
  return card;
}

function renderGames(customStatusMessage) {
  if (!libraryList) return;
  libraryList.innerHTML = "";

  const visibleGames = getVisibleGames();
  visibleGames.forEach((game) => {
    libraryList.append(createGameCard(game));
  });

  const activeBtn =
    filterButtons.find((btn) => btn.dataset.filter === currentFilter) ||
    filterButtons[0];
  const filterName = activeBtn ? activeBtn.textContent.trim() : "전체";

  if (visibleGames.length === 0) {
    if (emptyLibraryState) {
      emptyLibraryState.hidden = false;
      emptyLibraryText.textContent = `'${filterName}' 조건에 맞는 게임 카드가 없습니다.`;
      if (currentFilter !== "all") {
        emptyLibraryAction.textContent = "전체 보기";
        emptyLibraryAction.href = "#library";
      } else {
        emptyLibraryAction.textContent = "새 게임 추가하러 가기";
        emptyLibraryAction.href = "#add-game-section";
      }
    }
    if (libraryMessage) {
      libraryMessage.textContent =
        customStatusMessage ||
        `${filterName} 게임이 없습니다. '전체 보기'를 누르거나 다른 필터를 선택해 보세요.`;
    }
  } else {
    if (emptyLibraryState) {
      emptyLibraryState.hidden = true;
    }
    if (libraryMessage) {
      libraryMessage.textContent =
        customStatusMessage ||
        `${filterName} 게임 ${visibleGames.length}개가 표시됩니다.`;
    }
  }

  syncStatsDisplay();
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter || "all";

    filterButtons.forEach((btn) => {
      const selected = btn === button;
      btn.classList.toggle("is-active", selected);
      btn.setAttribute("aria-pressed", String(selected));
    });

    renderGames();
  });
});

if (emptyLibraryAction) {
  emptyLibraryAction.addEventListener("click", (event) => {
    if (currentFilter === "all") return;
    event.preventDefault();
    const allButton = document.querySelector(
      '.filter-button[data-filter="all"]',
    );
    if (allButton) {
      allButton.click();
      allButton.focus();
    }
  });
}

if (libraryList) {
  libraryList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;
    const targetIndex = games.findIndex((item) => item.id === id);
    if (targetIndex === -1) return;

    const visibleBefore = getVisibleGames();
    const visibleIndex = visibleBefore.findIndex((item) => item.id === id);
    const targetGame = games[targetIndex];

    let statusText = "";

    if (action === "toggle") {
      targetGame.cancelled = !targetGame.cancelled;
      statusText = targetGame.cancelled
        ? `'${targetGame.title}' 게임이 [완결] 상태로 변경되었습니다.`
        : `'${targetGame.title}' 게임이 [플레이 중] 상태로 변경되었습니다.`;
    } else if (action === "remove") {
      games.splice(targetIndex, 1);
      statusText = `'${targetGame.title}' 게임이 서재 목록에서 제거되었습니다.`;
    } else {
      return;
    }

    renderGames(statusText);

    const visibleAfter = getVisibleGames();
    const stillInList =
      action === "toggle" && visibleAfter.some((item) => item.id === id);
    let nextFocusEl = null;

    if (stillInList) {
      const cardEl = libraryList.querySelector(`[data-id="${id}"]`);
      nextFocusEl =
        cardEl?.querySelector(`button[data-action="${action}"]`) || null;
    } else {
      const fallbackItem =
        visibleAfter[visibleIndex] ||
        visibleAfter[visibleIndex - 1] ||
        visibleAfter[0];
      if (fallbackItem) {
        const fallbackCard = libraryList.querySelector(
          `[data-id="${fallbackItem.id}"]`,
        );
        nextFocusEl = fallbackCard?.querySelector("button") || null;
      }
      if (!nextFocusEl) {
        nextFocusEl = document.querySelector(
          '.filter-button[aria-pressed="true"]',
        );
      }
    }

    nextFocusEl?.focus();
  });
}

renderGames();

// 4. 새 게임 직접 추가 + 13주차 sessionStorage 임시 보관·복구·초기화 + 14주차 사용성 개선
const addGameForm = document.querySelector("#addGameForm");
const newGameTitleInput = document.querySelector("#newGameTitle");
const titleField = document.querySelector("#title-field");
const titleHelp = document.querySelector("#title-help");
const titleCount = document.querySelector("#title-count");
const titleError = document.querySelector("#title-error");

const genreSelect = document.querySelector("#newGameGenre");
const customGenreWrapper = document.querySelector("#custom-genre-wrapper");
const customGenreInput = document.querySelector("#customGenreInput");
const newGameMemoInput = document.querySelector("#newGameMemo");

const addGameButton = document.querySelector("#addGameButton");
const submitStatus = document.querySelector("#submit-status");
const addGameMessage = document.querySelector("#addGameMessage");

const draftKey = "game-collector-draft-v1";
const draftStatus = document.querySelector("#draft-status");
const draftDiscard = document.querySelector("#draft-discard");

const forceSaveFailure = new URLSearchParams(location.search).has("save-error");
let isSubmitting = false;

function getDraftValues() {
  return {
    title: newGameTitleInput ? newGameTitleInput.value : "",
    genre: genreSelect ? genreSelect.value : "액션 / RPG",
    customGenre: customGenreInput ? customGenreInput.value : "",
    memo: newGameMemoInput ? newGameMemoInput.value : "",
  };
}

function hasDraftInput(draft) {
  return Boolean(
    draft.title.trim() ||
    draft.customGenre.trim() ||
    draft.memo.trim() ||
    draft.genre !== "액션 / RPG",
  );
}

function clearDraft() {
  try {
    sessionStorage.removeItem(draftKey);
  } catch {
    // 저장소를 쓸 수 없는 경우 무시
  }
  if (draftDiscard) draftDiscard.hidden = true;
  if (draftStatus) draftStatus.textContent = "";
}

function saveDraft() {
  if (!draftStatus) return;
  const draft = getDraftValues();

  if (!hasDraftInput(draft)) {
    clearDraft();
    return;
  }

  try {
    sessionStorage.setItem(draftKey, JSON.stringify(draft));
    const savedMessage = "작성 중인 게임 내용을 현재 탭에 임시 보관했습니다.";
    if (draftStatus.textContent !== savedMessage) {
      draftStatus.textContent = savedMessage;
    }
    if (draftDiscard) draftDiscard.hidden = false;
  } catch {
    draftStatus.textContent =
      "작성 내용을 임시 보관하지 못했습니다. 새로고침하면 입력값이 사라질 수 있습니다.";
  }
}

function readDraft() {
  try {
    const raw = sessionStorage.getItem(draftKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

function syncCustomGenreField() {
  if (!genreSelect || !customGenreWrapper || !customGenreInput) return;
  const isCustom = genreSelect.value === "기타(직접 입력)";
  customGenreWrapper.hidden = !isCustom;
  customGenreInput.disabled = !isCustom;
  if (!isCustom) {
    customGenreInput.value = "";
  }
}

function updateTitleExperience() {
  if (!newGameTitleInput || !titleCount || !titleField || !titleHelp) return;
  const length = newGameTitleInput.value.length;
  const enough = newGameTitleInput.value.trim().length >= 2;
  const invalid = newGameTitleInput.getAttribute("aria-invalid") === "true";

  titleCount.textContent = `${length} / 40자`;
  titleField.classList.toggle("is-valid", enough && !invalid);

  if (!invalid) {
    titleHelp.textContent = enough
      ? "입력 조건을 충족했습니다."
      : "게임 제목을 2자 이상 입력해 주세요.";
  }
}

function restoreDraft() {
  const draft = readDraft();
  if (!draft) return;

  if (newGameTitleInput && typeof draft.title === "string") {
    newGameTitleInput.value = draft.title.slice(0, 40);
  }

  const allowedGenres = [
    "액션 / RPG",
    "시뮬레이션 / 인디",
    "로그라이크",
    "기타(직접 입력)",
  ];
  if (genreSelect) {
    genreSelect.value = allowedGenres.includes(draft.genre)
      ? draft.genre
      : "액션 / RPG";
  }

  syncCustomGenreField();

  if (customGenreInput && genreSelect?.value === "기타(직접 입력)") {
    customGenreInput.value = String(draft.customGenre || "");
  }

  if (newGameMemoInput) {
    newGameMemoInput.value = String(draft.memo || "").slice(0, 60);
  }

  updateTitleExperience();

  if (draftStatus) {
    draftStatus.textContent =
      "임시 보관된 작성 내용을 불러왔습니다. 이어서 입력하거나 등록해 보세요.";
  }
  if (draftDiscard) {
    draftDiscard.hidden = false;
  }
}

function showTitleError(message) {
  newGameTitleInput.setAttribute("aria-invalid", "true");
  titleError.textContent = message;
  titleField.classList.remove("is-valid");
  titleField.classList.add("has-error");
  return false;
}

function clearTitleError() {
  newGameTitleInput.removeAttribute("aria-invalid");
  titleError.textContent = "";
  titleField.classList.remove("has-error");
  updateTitleExperience();
}

function validateTitle() {
  const title = newGameTitleInput.value.trim();
  if (!title) {
    return showTitleError("게임 제목을 입력해 주세요.");
  }
  if (title.length < 2) {
    return showTitleError("게임 제목을 2자 이상 입력해 주세요.");
  }
  clearTitleError();
  return true;
}

if (genreSelect) {
  genreSelect.addEventListener("change", syncCustomGenreField);
  syncCustomGenreField();
}

if (newGameTitleInput) {
  newGameTitleInput.addEventListener("input", () => {
    updateTitleExperience();
    if (newGameTitleInput.getAttribute("aria-invalid") === "true") {
      validateTitle();
    }
  });
}

if (addGameForm) {
  addGameForm.addEventListener("input", saveDraft);
  addGameForm.addEventListener("change", saveDraft);
}

if (draftDiscard) {
  draftDiscard.addEventListener("click", () => {
    if (isSubmitting) return;
    clearDraft();
    addGameForm?.reset();
    syncCustomGenreField();
    clearTitleError();
    if (submitStatus) submitStatus.textContent = "";
    if (draftStatus) {
      draftStatus.textContent =
        "임시 초안을 지우고 처음부터 다시 입력할 수 있습니다.";
    }
    newGameTitleInput?.focus();
  });
}

function setSubmitState(loading, message) {
  isSubmitting = loading;
  if (!addGameForm || !addGameButton || !submitStatus) return;
  addGameForm.setAttribute("aria-busy", String(loading));
  addGameButton.disabled = loading;
  if (draftDiscard) draftDiscard.disabled = loading;
  addGameButton.textContent = loading
    ? "서재에 등록하는 중…"
    : "서재에 추가하기 →";
  submitStatus.textContent = message;
}

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function persistNewGame() {
  await wait(500);
  if (forceSaveFailure) {
    throw new Error("저장 실패 테스트");
  }
}

if (addGameForm) {
  addGameForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (!validateTitle()) {
      newGameTitleInput.focus();
      return;
    }

    let finalGenre = genreSelect ? genreSelect.value : "기타";
    if (finalGenre === "기타(직접 입력)") {
      finalGenre = customGenreInput.value.trim() || "기타";
    }

    const gameTitle = newGameTitleInput.value.trim();
    const memoText = newGameMemoInput ? newGameMemoInput.value.trim() : "";
    setSubmitState(true, "새 게임을 서재에 등록하고 있습니다.");

    try {
      await persistNewGame();

      const newGame = {
        id: `game-${Date.now()}`,
        title: gameTitle,
        genre: memoText ? `${finalGenre} · ${memoText}` : finalGenre,
        cancelled: false,
        createdAt: new Date().toISOString(),
      };

      games.unshift(newGame);
      clearDraft();

      // 14주차 사용성 개선: 등록 후 '플레이 중' 필터를 활성화해 새 카드를 즉시 표시
      currentFilter = "playing";
      filterButtons.forEach((button) => {
        const selected = button.dataset.filter === "playing";
        button.classList.toggle("is-active", selected);
        button.setAttribute("aria-pressed", String(selected));
      });

      renderGames(
        `'${gameTitle}' 게임이 서재에 추가되었습니다. ('플레이 중' 목록 표시)`,
      );

      setSubmitState(false, "");
      if (addGameMessage) {
        addGameMessage.textContent = `'${gameTitle}' 게임이 서재에 추가되었습니다.`;
        addGameMessage.classList.add("is-success");
      }

      addGameForm.reset();
      syncCustomGenreField();
      clearTitleError();
      newGameTitleInput.focus();
    } catch {
      setSubmitState(
        false,
        "저장하지 못했습니다. 입력한 내용과 임시 초안은 그대로 두었습니다. 다시 시도해 주세요.",
      );
      addGameButton.focus();
    }
  });
}

restoreDraft();

// 5. 주요 기능 탭 UI
const tabs = [...document.querySelectorAll(".tab")];
const panels = [...document.querySelectorAll(".panel")];

function resetTabsAndPanels() {
  tabs.forEach((tab) => {
    tab.classList.remove("is-active");
    tab.setAttribute("aria-selected", "false");
  });

  panels.forEach((panel) => {
    panel.classList.remove("is-active");
    panel.hidden = true;
  });
}

function activateTab(clickedTab) {
  const targetSelector = clickedTab.dataset.target;
  const targetPanel = document.querySelector(targetSelector);
  if (!targetPanel) return;

  clickedTab.classList.add("is-active");
  clickedTab.setAttribute("aria-selected", "true");

  targetPanel.classList.add("is-active");
  targetPanel.hidden = false;
}

tabs.forEach((tab) => {
  tab.addEventListener("click", (event) => {
    resetTabsAndPanels();
    activateTab(event.currentTarget);
  });
});

// 6. 소식 받기 유효성 검사
const saveMessage = document.querySelector("#saveMessage");
const saveButton = document.querySelector("#saveButton");
const emailInput = document.querySelector("#email");

if (saveButton && emailInput && saveMessage) {
  saveButton.addEventListener("click", () => {
    const emailValue = emailInput.value.trim();

    if (emailValue === "") {
      saveMessage.textContent = "이메일 주소를 입력해 주세요.";
      emailInput.focus();
      return;
    }

    if (!emailInput.checkValidity()) {
      saveMessage.textContent =
        "올바른 이메일 형식을 입력해 주세요. (예: name@example.com)";
      emailInput.focus();
      return;
    }

    saveMessage.textContent = `${emailValue} 주소로 할인 알림 신청이 완료되었습니다.`;
    saveMessage.classList.add("is-saved");
    saveButton.textContent = "신청 완료";
    saveButton.disabled = true;
  });
}

// 7. 서비스 이용 설정 (테마, 글자 수, 동의, 초기화)
const themeButton = document.querySelector("#themeButton");
const userNameInput = document.querySelector("#userName");
const userNameCount = document.querySelector("#userNameCount");
const agreeCheck = document.querySelector("#agreeCheck");
const agreeMessage = document.querySelector("#agreeMessage");
const startButton = document.querySelector("#startButton");
const resetSettingsButton = document.querySelector("#resetSettingsButton");

if (themeButton) {
  themeButton.addEventListener("click", () => {
    const isDark = document.body.classList.toggle("dark");
    themeButton.textContent = isDark
      ? "밝은 테마로 바꾸기"
      : "어두운 테마로 바꾸기";
    themeButton.setAttribute("aria-pressed", String(isDark));
  });
}

if (userNameInput && userNameCount) {
  userNameInput.addEventListener("input", () => {
    userNameCount.textContent = `${userNameInput.value.length} / 10`;
  });
}

function syncAgreeState() {
  if (!agreeCheck || !startButton || !agreeMessage) return;
  const agreed = agreeCheck.checked;
  startButton.disabled = !agreed;
  agreeMessage.textContent = agreed
    ? "확인이 완료되었습니다. 서비스를 시작할 수 있습니다."
    : "안내 확인 후 서비스를 시작할 수 있습니다.";
  agreeMessage.classList.toggle("is-ready", agreed);
}

if (agreeCheck) {
  agreeCheck.addEventListener("change", syncAgreeState);
}

if (startButton) {
  startButton.addEventListener("click", () => {
    if (!agreeCheck?.checked) return;
    const nameText = userNameInput?.value.trim();
    agreeMessage.textContent = nameText
      ? `${nameText}님, 게임 수집가 서비스를 시작합니다.`
      : "게임 수집가 서비스를 시작합니다.";
  });
}

if (resetSettingsButton) {
  resetSettingsButton.addEventListener("click", () => {
    if (userNameInput) userNameInput.value = "";
    if (userNameCount) userNameCount.textContent = "0 / 10";
    if (agreeCheck) agreeCheck.checked = false;
    syncAgreeState();
    userNameInput?.focus();
  });
}
