const SITE_NAME = "게임 수집가";

// 1. 메뉴 현재 상태 및 브라우저 탭 제목 동기화 (11주차)
const navLinks = [...document.querySelectorAll(".main-nav a")];
const menuToggle = document.querySelector("#menuToggle");
const mainNav = document.querySelector("#mainNav");

function updateCurrentNav(activeLink) {
  const matched =
    activeLink ||
    navLinks.find((link) => link.getAttribute("href") === location.hash) ||
    navLinks[0];

  navLinks.forEach((link) => {
    if (link === matched) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  const currentLink = document.querySelector(
    '.main-nav a[aria-current="page"]',
  );
  const pageName = currentLink ? currentLink.textContent.trim() : "홈";
  document.title = `${pageName} | ${SITE_NAME}`;
}

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    updateCurrentNav(link);
    if (mainNav && mainNav.classList.contains("is-open")) {
      mainNav.classList.remove("is-open");
      if (menuToggle) {
        menuToggle.textContent = "메뉴 열기";
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "메뉴 열기");
      }
    }
  });
});

window.addEventListener("hashchange", () => updateCurrentNav());
updateCurrentNav();

// 2. 모바일 메뉴 토글 및 Escape 닫기 + 초점 복귀 (11주차)
if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("is-open");
    menuToggle.textContent = isOpen ? "메뉴 닫기" : "메뉴 열기";
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "메뉴 닫기" : "메뉴 열기");
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !mainNav.classList.contains("is-open"))
      return;

    mainNav.classList.remove("is-open");
    menuToggle.textContent = "메뉴 열기";
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "메뉴 열기");
    menuToggle.focus();
  });
}

// 3. 오늘의 추천 폼
const recommendForm = document.querySelector(".recommend-form");
const recommendResult = document.querySelector("#recommendResult");

const genreRecommendations = {
  rpg: "발더스 게이트 3, 위쳐 3",
  action: "하데스, 세키로",
  simulation: "스타듀 밸리, 데이브 더 다이버",
};

if (recommendForm && recommendResult) {
  recommendForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const checked = [
      ...recommendForm.querySelectorAll('input[name="genre"]:checked'),
    ];

    if (checked.length === 0) {
      recommendResult.textContent =
        "선택된 장르가 없습니다. RPG, 액션, 시뮬레이션 중 하나 이상을 선택해 주세요.";
      return;
    }

    const picked = checked
      .map((input) => genreRecommendations[input.value])
      .filter(Boolean)
      .join(", ");

    recommendResult.textContent = `선택하신 장르 추천작: ${picked}`;
  });
}

// 4. 서재 통계 갱신 및 상태 변경 / 필터 / 빈 상태 (11주차)
const totalGamesCountEl = document.querySelector("#totalGamesCount");
const playingGamesCountEl = document.querySelector("#playingGamesCount");
const completedGamesCountEl = document.querySelector("#completedGamesCount");
const libraryMessage = document.querySelector("#libraryMessage");
const featuresList = document.querySelector(".features-list");
const filterButtons = [...document.querySelectorAll(".filter-button")];
const emptyLibraryState = document.querySelector("#emptyLibraryState");
const emptyLibraryText = document.querySelector("#emptyLibraryText");
const emptyLibraryAction = document.querySelector("#emptyLibraryAction");

let totalGameCount = 124;
let playingGameCount = 5;
let completedGameCount = 42;
let currentFilter = "all";

function syncStatsDisplay() {
  if (totalGamesCountEl) totalGamesCountEl.textContent = `${totalGameCount}개`;
  if (playingGamesCountEl)
    playingGamesCountEl.textContent = `${playingGameCount}개`;
  if (completedGamesCountEl)
    completedGamesCountEl.textContent = `${completedGameCount}개`;
}

function getAllCards() {
  return [...document.querySelectorAll(".features-list .feature-card")];
}

function getVisibleCards() {
  return getAllCards().filter((card) => {
    const status =
      card.dataset.status ||
      (card.classList.contains("is-completed") ? "completed" : "playing");
    if (currentFilter === "all") return true;
    return status === currentFilter;
  });
}

function renderLibraryFilter() {
  const cards = getAllCards();
  let visibleCount = 0;

  cards.forEach((card) => {
    const status =
      card.dataset.status ||
      (card.classList.contains("is-completed") ? "completed" : "playing");
    const matches = currentFilter === "all" || status === currentFilter;
    card.hidden = !matches;
    if (matches) visibleCount += 1;
  });

  const activeFilterBtn =
    filterButtons.find((btn) => btn.dataset.filter === currentFilter) ||
    filterButtons[0];
  const filterName = activeFilterBtn
    ? activeFilterBtn.textContent.trim()
    : "전체";

  if (visibleCount === 0) {
    if (emptyLibraryState) {
      emptyLibraryState.hidden = false;
      emptyLibraryText.textContent = `${filterName} 상태의 게임이 없습니다.`;
      if (currentFilter !== "all") {
        emptyLibraryAction.textContent = "전체 보기";
        emptyLibraryAction.href = "#library";
      } else {
        emptyLibraryAction.textContent = "게임 추가하러 가기";
        emptyLibraryAction.href = "#add-game-section";
      }
    }
    if (libraryMessage) {
      libraryMessage.textContent = `${filterName} 게임이 없습니다. 다른 필터를 선택하거나 전체 보기를 눌러 보세요.`;
    }
  } else {
    if (emptyLibraryState) {
      emptyLibraryState.hidden = true;
    }
    if (libraryMessage) {
      libraryMessage.textContent = `${filterName} 게임 ${visibleCount}개가 표시됩니다.`;
    }
  }
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter || "all";

    filterButtons.forEach((btn) => {
      const selected = btn === button;
      btn.classList.toggle("is-active", selected);
      btn.setAttribute("aria-pressed", String(selected));
    });

    renderLibraryFilter();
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

function handleStatusChange(event) {
  const button = event.currentTarget;
  const card = button.closest(".feature-card");
  if (!card) return;

  const statusTextSpan = card.querySelector(".status-text");
  const gameTitle = card.querySelector("h3").textContent.trim();
  const isCompleted = card.classList.toggle("is-completed");

  const visibleBefore = getVisibleCards();
  const currentIndex = visibleBefore.indexOf(card);

  if (isCompleted) {
    card.dataset.status = "completed";
    statusTextSpan.textContent = "완결";
    button.textContent = "상태 변경 (플레이 중)";
    button.setAttribute("aria-label", `${gameTitle} 상태를 플레이 중으로 변경`);
    playingGameCount = Math.max(0, playingGameCount - 1);
    completedGameCount += 1;
    syncStatsDisplay();
    if (libraryMessage) {
      libraryMessage.textContent = `'${gameTitle}' 게임이 [완결] 상태로 업데이트되었습니다.`;
    }
  } else {
    card.dataset.status = "playing";
    statusTextSpan.textContent = "플레이 중";
    button.textContent = "상태 변경 (완결)";
    button.setAttribute("aria-label", `${gameTitle} 상태를 완결로 변경`);
    completedGameCount = Math.max(0, completedGameCount - 1);
    playingGameCount += 1;
    syncStatsDisplay();
    if (libraryMessage) {
      libraryMessage.textContent = `'${gameTitle}' 게임이 [플레이 중] 상태로 변경되었습니다.`;
    }
  }

  renderLibraryFilter();

  // 현재 필터에서 카드가 사라졌거나 이동했을 때 초점 유지
  const visibleAfter = getVisibleCards();
  const stillVisible = !card.hidden;
  const nextCardButton = stillVisible
    ? button
    : (
        visibleAfter[currentIndex] ||
        visibleAfter[currentIndex - 1] ||
        visibleAfter[0]
      )?.querySelector(".status-btn");
  const selectedFilter = document.querySelector(
    '.filter-button[aria-pressed="true"]',
  );

  (nextCardButton || selectedFilter)?.focus();
}

document.querySelectorAll(".status-btn").forEach((button) => {
  button.addEventListener("click", handleStatusChange);
});

renderLibraryFilter();

// 5. 새 게임 직접 추가 + 조건부 장르 입력 + 유효성 검증 + 저장 상태
const addGameForm = document.querySelector("#addGameForm");
const newGameTitleInput = document.querySelector("#newGameTitle");
const titleField = document.querySelector("#title-field");
const titleHelp = document.querySelector("#title-help");
const titleCount = document.querySelector("#title-count");
const titleError = document.querySelector("#title-error");

const genreSelect = document.querySelector("#newGameGenre");
const customGenreWrapper = document.querySelector("#custom-genre-wrapper");
const customGenreInput = document.querySelector("#customGenreInput");

const addGameButton = document.querySelector("#addGameButton");
const submitStatus = document.querySelector("#submit-status");
const addGameMessage = document.querySelector("#addGameMessage");

const forceSaveFailure = new URLSearchParams(location.search).has("save-error");

function syncCustomGenreField() {
  if (!genreSelect || !customGenreWrapper || !customGenreInput) return;
  const isCustom = genreSelect.value === "기타(직접 입력)";
  customGenreWrapper.hidden = !isCustom;
  customGenreInput.disabled = !isCustom;
  if (!isCustom) {
    customGenreInput.value = "";
  }
}

if (genreSelect) {
  genreSelect.addEventListener("change", syncCustomGenreField);
  syncCustomGenreField();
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

if (newGameTitleInput) {
  newGameTitleInput.addEventListener("input", () => {
    updateTitleExperience();
    if (newGameTitleInput.getAttribute("aria-invalid") === "true") {
      validateTitle();
    }
  });
}

function setSubmitState(loading, message) {
  if (!addGameForm || !addGameButton || !submitStatus) return;
  addGameForm.setAttribute("aria-busy", String(loading));
  addGameButton.disabled = loading;
  addGameButton.textContent = loading
    ? "서재에 등록하는 중…"
    : "서재에 추가하기 →";
  submitStatus.textContent = message;
}

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function persistNewGame() {
  await wait(600);
  if (forceSaveFailure) {
    throw new Error("저장 실패 테스트");
  }
}

if (addGameForm) {
  addGameForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!validateTitle()) {
      newGameTitleInput.focus();
      return;
    }

    let finalGenre = genreSelect ? genreSelect.value : "기타";
    if (finalGenre === "기타(직접 입력)") {
      finalGenre = customGenreInput.value.trim() || "기타";
    }

    const gameTitle = newGameTitleInput.value.trim();
    setSubmitState(true, "새 게임을 서재에 등록하고 있습니다.");

    try {
      await persistNewGame();

      const newCard = document.createElement("li");
      newCard.className = "feature-card";
      newCard.dataset.status = "playing";
      newCard.innerHTML = `
        <h3>${gameTitle}</h3>
        <p>장르: ${finalGenre}</p>
        <p class="status">상태: <span class="status-text">플레이 중</span></p>
        <button type="button" class="status-btn" aria-label="${gameTitle} 상태를 완결로 변경">상태 변경 (완결)</button>
      `;

      const newStatusBtn = newCard.querySelector(".status-btn");
      newStatusBtn.addEventListener("click", handleStatusChange);

      featuresList.prepend(newCard);

      totalGameCount += 1;
      playingGameCount += 1;
      syncStatsDisplay();
      renderLibraryFilter();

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
        "저장하지 못했습니다. 입력한 내용은 그대로 두었습니다. 다시 시도해 주세요.",
      );
      addGameButton.focus();
    }
  });
}

// 6. 주요 기능 탭 UI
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

// 7. 소식 받기 유효성 검사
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

// 8. 서비스 이용 설정 (테마, 글자 수, 동의, 초기화)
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
