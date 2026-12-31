(() => {
  // !!--- RESOLVE BASE URL PORTAL (AMAN UNTUK SUBPATH GITHUB PAGES) ---!!
  const portalBaseUrl = (() => {
    const scriptSrc = document.currentScript?.src;
    if (scriptSrc) {
      return new URL("../", scriptSrc).href;
    }
    return new URL("./", window.location.href).href;
  })();

  const resolvePortalAsset = (relPath) =>
    new URL(String(relPath).replace(/^\/+/, ""), portalBaseUrl).href;

  // !!--- DETEKSI LOGO TANPA ROOT-RELATIVE (/assets/...) ---!!
  const logoCandidates = [
    resolvePortalAsset("assets/logo-hasci.png"),
    new URL("../assets/logo-hasci.png", portalBaseUrl).href,
  ];

  for (const url of logoCandidates) {
    const probe = new Image();
    probe.onload = () => {
      if (!document.documentElement.style.getPropertyValue("--portal-logo-url")) {
        document.documentElement.style.setProperty("--portal-logo-url", `url("${url}")`);
      }
    };
    probe.src = url;
  }

  const overlay = document.createElement("div");
  overlay.id = "portalTransitionOverlay";
  overlay.className =
    "fixed inset-0 z-[90] pointer-events-none bg-[#0c0d10] opacity-0 transition-opacity duration-300 flex items-center justify-center";
  overlay.innerHTML = `
    <div class="flex items-center gap-2.5 text-xs font-mono uppercase tracking-[0.28em] text-amber-300">
      <span class="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
      <span>HASCI KARAWANG</span>
    </div>
  `;
  document.body.appendChild(overlay);

  requestAnimationFrame(() => {
    overlay.classList.remove("opacity-100");
    overlay.classList.add("opacity-0");
  });

  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[href]");
    if (!link) return;

    const href = link.getAttribute("href") || "";
    if (
      !href ||
      href.startsWith("#") ||
      href.startsWith("http") ||
      href.startsWith("mailto:") ||
      href.startsWith("tel:") ||
      link.target === "_blank" ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey
    ) {
      return;
    }

    e.preventDefault();
    overlay.classList.remove("pointer-events-none", "opacity-0");
    overlay.classList.add("opacity-100");

    setTimeout(() => {
      window.location.href = href;
    }, 220);
  });

  const revealEls = document.querySelectorAll("[data-reveal]");
  if (revealEls.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  window.portalEsc = (v) => {
    const d = document.createElement("div");
    d.textContent = String(v ?? "");
    return d.innerHTML;
  };

  window.portalHasSb = () => typeof sb !== "undefined" && !!sb && typeof sb.from === "function";

  // !!--- FALLBACK SUPABASE CONFIG RELATIF KE SUBPATH ---!!
  window.ensurePortalSupabase = async () => {
    if (window.portalHasSb()) return true;
    const fallbacks = [new URL("../js/supabase-config.js", portalBaseUrl).href];
    for (const src of fallbacks) {
      await new Promise((resolve) => {
        const s = document.createElement("script");
        s.src = src;
        s.onload = () => resolve(true);
        s.onerror = () => resolve(false);
        document.head.appendChild(s);
      });
      if (window.portalHasSb()) return true;
    }
    return false;
  };

  window.renderPortalNav = (activeKey) => {
    const items = [
      { key: "home", label: "Beranda", href: "index.html" },
      { key: "about", label: "Tentang", href: "tentang.html" },
      { key: "org", label: "Struktur", href: "struktur.html" },
      { key: "news", label: "Berita", href: "berita.html" },
      { key: "events", label: "Agenda", href: "agenda.html" },
      { key: "contact", label: "Hubungi Kami", href: "hubungi.html" },
    ];

    const navHtml = items
      .map((it) => {
        const active = it.key === activeKey
          ? "bg-amber-500/15 text-amber-300 border border-amber-500/35 font-semibold"
          : "text-zinc-300 hover:bg-white/5 hover:text-white border border-transparent";
        return `<a href="${it.href}" class="press-anim px-3 py-1.5 rounded-lg text-xs whitespace-nowrap ${active}">${it.label}</a>`;
      })
      .join("");

    const navLogoPrimary = resolvePortalAsset("assets/logo-hasci.png");
    const navLogoFallback = new URL("../assets/logo-hasci.png", portalBaseUrl).href;

    const header = document.getElementById("portalHeader");
    if (header) {
      header.innerHTML = `
        <div class="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between gap-4">
          <a href="index.html" class="press-anim flex items-center gap-3 shrink-0">
            <img src="${navLogoPrimary}" alt="Logo HASCI"
              onerror="if(!this.dataset.fbDone){this.dataset.fbDone='1';this.src='${navLogoFallback}';}"
              class="w-9 h-9 object-contain" />
            <div>
              <div class="text-sm font-black tracking-wide text-white">HASCI KARAWANG</div>
              <div class="text-[10px] font-mono uppercase tracking-[0.2em] text-amber-400">Chapter Portal</div>
            </div>
          </a>
          <nav class="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">${navHtml}</nav>
        </div>
      `;
    }

    const footer = document.getElementById("portalFooter");
    if (footer) {
      footer.innerHTML = `
        <div class="max-w-6xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-zinc-500">
          <span>© ${new Date().getFullYear()} HASCI Chapter Karawang.</span>
          <div class="flex items-center gap-4">
            <a href="struktur.html" class="hover:text-amber-300">Struktur Organisasi</a>
            <a href="berita.html" class="hover:text-amber-300">Berita</a>
            <a href="hubungi.html" class="hover:text-amber-300">Hubungi Kami</a>
          </div>
        </div>
      `;
    }
  };
})();
