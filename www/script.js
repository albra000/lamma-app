// LAMMA — page interactions (static data, no database)
"use strict";

// PWA: register the offline service worker when served over http(s)
if ("serviceWorker" in navigator && /^https?:$/.test(window.location.protocol)) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}

const states = [
  "الخرطوم", "الجزيرة", "كسلا", "البحر الأحمر", "القضارف", "سنار",
  "النيل الأبيض", "النيل الأزرق", "الشمالية", "نهر النيل",
  "شمال كردفان", "جنوب كردفان", "غرب كردفان", "شمال دارفور",
  "جنوب دارفور", "غرب دارفور", "وسط دارفور", "شرق دارفور"
];

const restaurants = Array.isArray(window.LAMMA_RESTAURANTS) ? window.LAMMA_RESTAURANTS : [];

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));

document.addEventListener("DOMContentLoaded", () => {
  const stateSelect = document.getElementById("state");
  const searchButton = document.getElementById("searchBtn");
  const subtitle = document.getElementById("restaurantSubtitle");
  const resultsMessage = document.getElementById("resultsMessage");
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  const categories = document.querySelectorAll(".category");
  const restaurantList = document.getElementById("restaurantList");
  const resetButton = document.getElementById("resetFilters");
  const restaurantsSection = document.getElementById("restaurants");

  let activeState = "";
  let activeCategory = "";

  if (stateSelect) {
    states.forEach((state) => {
      const option = document.createElement("option");
      option.value = state;
      option.textContent = state;
      stateSelect.appendChild(option);
    });
  }

  const cardTemplate = (restaurant) => {
    const name = escapeHtml(restaurant.name);
    const state = escapeHtml(restaurant.state);
    const category = escapeHtml(restaurant.category);
    const description = escapeHtml(restaurant.description);
    const meals = Array.isArray(restaurant.meals) ? restaurant.meals : [];
    const rating = Number(restaurant.rating) || 0;
    const mealsLabel = meals.length === 1 ? "وجبة واحدة" : `${meals.length} وجبات`;

    return `
      <article class="restaurant-card">
        <div class="card-media">
          <img src="${escapeHtml(restaurant.image)}" alt="صورة من ${name}" loading="lazy" decoding="async">
          <span class="card-badge">${category}</span>
          <span class="card-rating" aria-label="التقييم ${rating} من 5">★ ${rating.toFixed(1)}</span>
        </div>
        <div class="card-body">
          <h3>${name}</h3>
          <div class="card-location"><span aria-hidden="true">⌖</span> ${state}</div>
          <p class="card-desc">${description}</p>
          <div class="meal-tags">
            ${meals.map((meal) => `<span class="meal-tag">${escapeHtml(meal)}</span>`).join("")}
          </div>
          <div class="card-footer">
            <span class="card-status"><span></span> مطعم معتمد</span>
            <span class="card-count">${mealsLabel}</span>
          </div>
        </div>
      </article>`;
  };

  const emptyTemplate = () => {
    const subject = activeCategory ? `مطاعم ${escapeHtml(activeCategory)}` : "مطاعم";
    const place = activeState ? ` في ولاية ${escapeHtml(activeState)}` : " حاليًا";
    return `
      <div class="empty-state">
        <div class="empty-illustration">🍽️</div>
        <b>ما لقينا ${subject}${place}</b>
        <p>جرّب ولاية أو تصنيف ثاني، أو اضغط «عرض كل المطاعم» عشان تشوف كل الخيارات المتاحة.</p>
        <a href="#join" class="outline-action">انضم إلى لمّة <span>←</span></a>
      </div>`;
  };

  const getFiltered = () =>
    restaurants.filter((restaurant) => {
      const stateMatches = !activeState || restaurant.state === activeState;
      const categoryMatches = !activeCategory || restaurant.category === activeCategory;
      return stateMatches && categoryMatches;
    });

  const updateHeading = (count) => {
    if (subtitle) {
      if (activeState && activeCategory) {
        subtitle.textContent = `مطاعم ${activeCategory} في ولاية ${activeState}`;
      } else if (activeState) {
        subtitle.textContent = `المطاعم المتاحة في ولاية ${activeState}`;
      } else if (activeCategory) {
        subtitle.textContent = `اختيارات ${activeCategory} من مختلف الولايات`;
      } else {
        subtitle.textContent = "مطاعم من مختلف ولايات السودان — اختر ولايتك أو تصنيفك";
      }
    }

    if (resultsMessage) {
      if (!count) {
        resultsMessage.textContent = "ما في نتائج مطابقة حاليًا · جرّب ولاية أو تصنيفًا آخر.";
      } else {
        const label = count === 1 ? "مطعم واحد"
          : count === 2 ? "مطعمين"
          : count <= 10 ? `${count} مطاعم`
          : `${count} مطعمًا`;
        resultsMessage.textContent = `عرض ${label} · البيانات تجريبية ويمكن تحديثها من ملف data.js.`;
      }
    }

    if (resetButton) resetButton.hidden = !(activeState || activeCategory);
  };

  const render = () => {
    if (!restaurantList) return;
    const list = getFiltered();
    restaurantList.innerHTML = list.length ? list.map(cardTemplate).join("") : emptyTemplate();
    updateHeading(list.length);
  };

  searchButton?.addEventListener("click", () => {
    activeState = stateSelect?.value || "";
    render();
    restaurantsSection?.scrollIntoView({ behavior: "smooth" });
  });

  resetButton?.addEventListener("click", () => {
    activeState = "";
    activeCategory = "";
    if (stateSelect) stateSelect.value = "";
    categories.forEach((item) => {
      item.classList.remove("selected");
      item.setAttribute("aria-pressed", "false");
    });
    render();
    restaurantsSection?.scrollIntoView({ behavior: "smooth" });
  });

  categories.forEach((category) => {
    category.addEventListener("click", () => {
      const value = category.dataset.category || "";
      const isActive = activeCategory === value;
      activeCategory = isActive ? "" : value;

      categories.forEach((item) => {
        const selected = !isActive && item === category;
        item.classList.toggle("selected", selected);
        item.setAttribute("aria-pressed", String(selected));
      });

      render();
      restaurantsSection?.scrollIntoView({ behavior: "smooth" });
    });
  });

  menuToggle?.addEventListener("click", () => {
    const opened = mainNav?.classList.toggle("open") ?? false;
    menuToggle.setAttribute("aria-expanded", String(opened));
    menuToggle.setAttribute("aria-label", opened ? "إغلاق القائمة" : "فتح القائمة");
  });

  mainNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle?.setAttribute("aria-expanded", "false");
    });
  });

  render();
});
