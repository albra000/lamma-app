// LAMMA — page interactions (Supabase connection will be added in the next stage)
"use strict";

// PWA: register the offline service worker when served over http(s) (skipped inside the native app)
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

document.addEventListener("DOMContentLoaded", () => {
  const stateSelect = document.getElementById("state");
  const searchButton = document.getElementById("searchBtn");
  const subtitle = document.getElementById("restaurantSubtitle");
  const resultsMessage = document.getElementById("resultsMessage");
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  const categories = document.querySelectorAll(".category");

  if (stateSelect) {
    states.forEach((state) => {
      const option = document.createElement("option");
      option.value = state;
      option.textContent = state;
      stateSelect.appendChild(option);
    });
  }

  searchButton?.addEventListener("click", () => {
    const selectedState = stateSelect?.value;
    if (!selectedState) {
      alert("الرجاء اختيار الولاية أولاً");
      stateSelect?.focus();
      return;
    }
    if (subtitle) subtitle.textContent = `المطاعم المعتمدة في ولاية ${selectedState}`;
    if (resultsMessage) {
      resultsMessage.textContent = `اخترت ${selectedState}. حتظهر المطاعم هنا بعد تفعيل الربط بقاعدة البيانات.`;
    }
    document.getElementById("restaurants")?.scrollIntoView({ behavior: "smooth" });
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

  categories.forEach((category) => {
    category.addEventListener("click", () => {
      categories.forEach((item) => item.classList.remove("selected"));
      category.classList.add("selected");
      if (resultsMessage) {
        resultsMessage.textContent = `اخترت تصنيف ${category.dataset.category}. سيتم تفعيل التصفية عند ربط قاعدة البيانات.`;
      }
    });
  });
});
