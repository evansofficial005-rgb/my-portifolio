(function () {
    "use strict";

    /* ======================================================================
       1. MANUAL PROJECT SLIDER (NEXT / PREVIOUS ICON CONTROLS)
       ====================================================================== */
    function initProjectSlider() {
        const track = document.getElementById("projectTrack");
        const nextBtn = document.querySelector(".slide-next");
        const prevBtn = document.querySelector(".slide-prev");
        if (!track || !nextBtn || !prevBtn) return;

        function getStepSize() {
            const card = track.querySelector(".project-card");
            const gap = parseFloat(getComputedStyle(track).gap) || 36;
            return card ? card.getBoundingClientRect().width + gap : 400;
        }

        nextBtn.addEventListener("click", () => {
            const step = getStepSize();
            if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) {
                track.scrollTo({ left: 0, behavior: "smooth" });
            } else {
                track.scrollBy({ left: step, behavior: "smooth" });
            }
        });

        prevBtn.addEventListener("click", () => {
            const step = getStepSize();
            if (track.scrollLeft <= 4) {
                track.scrollTo({ left: track.scrollWidth, behavior: "smooth" });
            } else {
                track.scrollBy({ left: -step, behavior: "smooth" });
            }
        });
    }

    /* ======================================================================
       2. AUTOMATIC WEEKLY SPRINT DAY & PROGRESS TRACKER
       ====================================================================== */
    function parseLocalDate(dateStr) {
        if (!dateStr) return null;
        const parts = dateStr.split("-").map(Number);
        if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
        return new Date(parts[0], parts[1] - 1, parts[2]);
    }

    function initWeeklyProgress() {
        const now = new Date();
        const jsDay = now.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
        const weekDayNum = jsDay === 0 ? 7 : jsDay; // Mon = 1 .. Sun = 7

        const dayNames = {
            1: "Monday",
            2: "Tuesday",
            3: "Wednesday",
            4: "Thursday",
            5: "Friday",
            6: "Saturday",
            7: "Sunday"
        };

        function getSprintDay(startDateStr) {
            const start = parseLocalDate(startDateStr);
            if (!start) return weekDayNum;
            const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const diffDays = Math.floor((todayMidnight - start) / 86400000) + 1;
            return Math.max(1, Math.min(7, diffDays));
        }

        document.querySelectorAll(".work-card").forEach((card) => {
            const sprintDay = getSprintDay(card.dataset.startDate);

            const badge = card.querySelector(".day-indicator");
            if (badge) {
                badge.textContent = `${dayNames[weekDayNum]} · Day ${sprintDay} of 7`;
            }

            card.querySelectorAll(".day-pill").forEach((pill) => {
                const pillDay = Number(pill.dataset.day);
                pill.classList.remove("is-passed", "is-today");
                if (pillDay < sprintDay) {
                    pill.classList.add("is-passed");
                } else if (pillDay === sprintDay) {
                    pill.classList.add("is-today");
                }
            });

            const hasManualProgress = card.hasAttribute("data-progress") && card.dataset.progress !== "";
            const autoProgress = Math.round((sprintDay / 7) * 100);
            const pct = hasManualProgress
                ? Math.max(0, Math.min(100, Number(card.dataset.progress) || 0))
                : autoProgress;

            const percentEl = card.querySelector(".progress-percent");
            const fillEl = card.querySelector(".progress-fill");
            if (percentEl) percentEl.textContent = `${pct}%`;
            if (fillEl) fillEl.style.width = `${pct}%`;
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        initProjectSlider();
        initWeeklyProgress();
    });
})();