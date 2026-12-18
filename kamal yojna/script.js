document.addEventListener("DOMContentLoaded", () => {
  // 0. Apply Easy Site Config (from site-config.js)
  if (window.SITE_CONFIG) {
    const cfg = window.SITE_CONFIG;
    document.querySelectorAll("[data-config]").forEach((el) => {
      const key = el.getAttribute("data-config");
      if (cfg[key]) el.textContent = cfg[key];
    });
    if (cfg.whatsappChannelUrl) {
      document.querySelectorAll('a[href*="whatsapp.com/channel"]').forEach((a) => {
        a.href = cfg.whatsappChannelUrl;
      });
    }
    if (cfg.instagramUrl) {
      document.querySelectorAll('a[data-social="instagram"]').forEach((a) => {
        a.href = cfg.instagramUrl;
      });
    }
    if (cfg.youtubeUrl) {
      document.querySelectorAll('a[data-social="youtube"]').forEach((a) => {
        a.href = cfg.youtubeUrl;
      });
    }

    // Render any extra FAQs added in site-config.js
    const faqList = document.querySelector(".faq-list");
    if (faqList && Array.isArray(cfg.extraFaqs) && cfg.extraFaqs.length > 0) {
      cfg.extraFaqs.forEach((item) => {
        const details = document.createElement("details");
        details.className = "faq-item";
        const summary = document.createElement("summary");
        summary.textContent = item.question;
        const p = document.createElement("p");
        p.textContent = item.answer;
        details.appendChild(summary);
        details.appendChild(p);
        faqList.appendChild(details);
      });
    }

    // Render any extra Update cards added in site-config.js
    const updatesGrid = document.getElementById("updates-grid");
    if (updatesGrid && Array.isArray(cfg.extraUpdates) && cfg.extraUpdates.length > 0) {
      cfg.extraUpdates.forEach((item) => {
        const a = document.createElement("a");
        a.className = "update-card";
        a.href = item.url || "#";
        a.textContent = item.title;
        updatesGrid.appendChild(a);
      });
    }

    // Render any extra Content Sections added in site-config.js
    const extraContainer = document.getElementById("dynamic-extra-sections");
    if (extraContainer && Array.isArray(cfg.extraSections) && cfg.extraSections.length > 0) {
      extraContainer.style.display = "flex";
      extraContainer.style.flexDirection = "column";
      extraContainer.style.gap = "20px";
      cfg.extraSections.forEach((sec) => {
        const section = document.createElement("section");
        section.className = "content-card";
        const h2 = document.createElement("h2");
        h2.className = "section-heading";
        h2.textContent = sec.heading;
        const p = document.createElement("p");
        p.className = "section-intro";
        p.style.marginBottom = "0";
        p.textContent = sec.body;
        section.appendChild(h2);
        section.appendChild(p);
        extraContainer.appendChild(section);
      });
    }
  }

  // 1. Mobile Navigation Toggle
  const navToggle = document.querySelector(".nav-toggle");
  const mainNav = document.getElementById("primary-nav");

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Eligibility Checker
  const eligibilityForm = document.getElementById("eligibility-form");
  const eligibilityResult = document.getElementById("eligibility-result");

  if (eligibilityForm && eligibilityResult) {
    eligibilityForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const resident = document.getElementById("q-resident").value;
      const age = document.getElementById("q-age").value;
      const voter = document.getElementById("q-voter").value;
      const tax = document.getElementById("q-tax").value;

      const reasons = [];

      if (resident !== "yes") {
        reasons.push("यह योजना केवल उत्तर प्रदेश की स्थायी निवासी महिलाओं के लिए है।");
      }
      if (age !== "valid") {
        reasons.push("1 जनवरी 2027 के अनुसार आपकी उम्र 18 से 60 वर्ष के बीच होनी चाहिए।");
      }
      if (voter !== "yes") {
        reasons.push("आवेदन के लिए UP Voter ID या Form-6 की रसीद होना आवश्यक है।");
      }
      if (tax !== "no") {
        reasons.push("Income Tax Payer या नियमित सरकारी कर्मचारी इस योजना के लिए पात्र नहीं हैं।");
      }

      eligibilityResult.hidden = false;

      if (reasons.length === 0) {
        eligibilityResult.className = "result-box eligible";
        eligibilityResult.innerHTML = `
          <strong>बधाई हो! आप CM Kamal Yojana UP 2026 के लिए पात्र हैं।</strong><br>
          आप ₹20,000 की आर्थिक सहायता (2 किस्तों में) और ₹5–10 लाख तक के 0% ब्याज लोन के लिए
          <a href="https://cmkamal.up.gov.in" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:700;">cmkamal.up.gov.in</a>
          पर ऑनलाइन आवेदन कर सकती हैं।
        `;
      } else {
        eligibilityResult.className = "result-box not-eligible";
        eligibilityResult.innerHTML = `
          <strong>क्षमा करें, वर्तमान चयन के अनुसार आप पात्र नहीं हैं:</strong>
          <ul style="margin:8px 0 0 18px;padding:0;">
            ${reasons.map((r) => `<li>${r}</li>`).join("")}
          </ul>
        `;
      }
    });
  }

  // 3. 0% Interest Loan EMI Calculator
  const amountInput = document.getElementById("loan-amount");
  const tenureInput = document.getElementById("loan-tenure");
  const amountVal = document.getElementById("loan-amount-val");
  const tenureVal = document.getElementById("loan-tenure-val");
  const emiMonthly = document.getElementById("emi-monthly");

  const formatINR = (num) => "₹" + Number(num).toLocaleString("en-IN");

  function updateLoanCalculator() {
    if (!amountInput || !tenureInput) return;
    const amount = Number(amountInput.value);
    const months = Number(tenureInput.value);
    const years = (months / 12).toFixed(months % 12 === 0 ? 0 : 1);
    const monthly = Math.round(amount / months);

    amountVal.textContent = formatINR(amount);
    tenureVal.textContent = `${years} साल (${months} महीने)`;
    emiMonthly.textContent = `${formatINR(monthly)} / माह`;
  }

  if (amountInput && tenureInput) {
    amountInput.addEventListener("input", updateLoanCalculator);
    tenureInput.addEventListener("input", updateLoanCalculator);
    updateLoanCalculator();
  }

  // 4. Active Pill Highlight on Click
  const pills = document.querySelectorAll(".sub-nav .pill");
  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
    });
  });

  // 5. Interactive Document Readiness Checklist (with localStorage)
  const docChecklist = document.getElementById("doc-checklist");
  const docCountEl = document.getElementById("doc-count");
  const docFillEl = document.getElementById("doc-progress-fill");
  const docStatusEl = document.getElementById("doc-status-msg");

  if (docChecklist) {
    const checkboxes = Array.from(docChecklist.querySelectorAll('input[type="checkbox"]'));
    const STORAGE_KEY = "kamal_yojana_docs_v1";

    const saved = (() => {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      } catch {
        return {};
      }
    })();

    const updateChecklistUI = () => {
      const total = checkboxes.length;
      const checkedCount = checkboxes.filter((cb) => cb.checked).length;
      const pct = total ? Math.round((checkedCount / total) * 100) : 0;

      if (docCountEl) docCountEl.textContent = `${checkedCount} / ${total}`;
      if (docFillEl) docFillEl.style.width = `${pct}%`;

      if (docStatusEl) {
        if (checkedCount === total) {
          docStatusEl.textContent = "बधाई हो! सभी दस्तावेज़ तैयार हैं ✓";
          docStatusEl.classList.add("ready");
        } else {
          docStatusEl.textContent = `${total - checkedCount} दस्तावेज़ बाकी हैं`;
          docStatusEl.classList.remove("ready");
        }
      }

      checkboxes.forEach((cb) => {
        const label = cb.closest(".doc-check-item");
        if (label) label.classList.toggle("checked", cb.checked);
      });
    };

    checkboxes.forEach((cb) => {
      const key = cb.getAttribute("data-doc");
      if (key && saved[key]) cb.checked = true;

      cb.addEventListener("change", () => {
        if (key) saved[key] = cb.checked;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
        } catch {
          // ignore storage quota errors
        }
        updateChecklistUI();
      });
    });

    updateChecklistUI();
  }

  // 6. ID Finder Tabs (EPIC Voter ID / EPF UAN)
  const idTabs = document.querySelectorAll(".id-tab");
  const idPanels = document.querySelectorAll(".id-tab-panel");

  idTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetId = tab.getAttribute("data-tab");

      idTabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");

      idPanels.forEach((panel) => {
        const isTarget = panel.id === targetId;
        panel.hidden = !isTarget;
        panel.classList.toggle("active", isTarget);
      });
    });
  });

  // 7. Dynamic Social Share Links (WhatsApp, Facebook, Telegram)
  const shareUrl = encodeURIComponent(window.location.href);
  const shareTitle = encodeURIComponent(document.title);

  document.querySelectorAll("[data-share]").forEach((btn) => {
    const platform = btn.getAttribute("data-share");
    if (platform === "whatsapp") {
      btn.href = `https://api.whatsapp.com/send?text=${shareTitle}%20${shareUrl}`;
    } else if (platform === "facebook") {
      btn.href = `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`;
    } else if (platform === "telegram") {
      btn.href = `https://t.me/share/url?url=${shareUrl}&text=${shareTitle}`;
    }
  });

  // 8. Interactive Portal Walkthrough Tabs (if present)
  const walkTabs = document.querySelectorAll(".walk-tab");
  const walkPanels = document.querySelectorAll(".walk-panel");

  walkTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetId = tab.getAttribute("data-walk");

      walkTabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");

      walkPanels.forEach((panel) => {
        const isTarget = panel.id === targetId;
        panel.hidden = !isTarget;
        panel.classList.toggle("active", isTarget);
      });
    });
  });
});
