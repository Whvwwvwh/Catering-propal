/* REUSSETTE — interactions (sans dépendance) */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.add("js");

  /* En-tête : ombre au défilement */
  const hd = $(".site-header");
  if (hd) { const f = () => hd.classList.toggle("is-scrolled", scrollY > 10); addEventListener("scroll", f, { passive: true }); f(); }

  /* Apparition progressive au défilement */
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!still && "IntersectionObserver" in window) {
    const TXT = ".section h2, .section .subtitle, .section .text-sm, .pink-card, .cat-text, .proj-cards li, .orient li, .insights > div, .vs__col, .bp-why, .kpi, .cmp, .facts, .proj-cta, .testi, .discover__card, .moyens__right, .acc-pink, .list-acc, .logos, .person-card, .team figure, .download, .need";
    const IMG = ".trio, .collage3, .overlap, .chefs, .photo-fill, .engage__visual, .moyens__left > img, .shot";
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: .08 });
    const prep = (sel, cls) => $$(sel).forEach((el) => {
      if (el.closest(".hero, .banner, .split, .real, .rv, .rv-img, form, .confirm")) return;
      const sib = [...el.parentElement.children].filter((c) => c.matches(sel));
      el.style.setProperty("--d", Math.min(sib.indexOf(el), 5) * 0.08 + "s");
      el.classList.add(cls); io.observe(el);
    });
    prep(IMG, "rv-img"); prep(TXT, "rv");
  }

  /* Menu mobile */
  const burger = $(".burger"), nav = $("#nav");
  if (burger && nav) {
    const set = (o) => { burger.setAttribute("aria-expanded", o); burger.setAttribute("aria-label", o ? "Fermer le menu" : "Ouvrir le menu"); nav.classList.toggle("is-open", o); document.body.classList.toggle("menu-open", o); };
    burger.addEventListener("click", () => set(burger.getAttribute("aria-expanded") !== "true"));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("is-open")) { set(false); burger.focus(); } });
  }

  /* Retour en haut */
  const top = $(".to-top");
  if (top) {
    const f = () => top.classList.toggle("is-visible", scrollY > 500);
    addEventListener("scroll", f, { passive: true }); f();
    top.addEventListener("click", () => scrollTo({ top: 0 }));
  }

  /* Onglet « Je donne mon avis » repliable (mémorisé pendant la visite) */
  const tab = $(".avis-tab");
  if (tab) {
    const btn = $(".avis-tab__toggle", tab);
    const set = (c) => { tab.classList.toggle("is-collapsed", c); btn.setAttribute("aria-expanded", !c); btn.textContent = c ? "‹" : "›"; try { sessionStorage.setItem("avis-tab", c ? "1" : "0"); } catch (e) {} };
    let c = false; try { c = sessionStorage.getItem("avis-tab") === "1"; } catch (e) {}
    set(c); btn.addEventListener("click", () => set(!tab.classList.contains("is-collapsed")));
  }

  /* Nos offres : écran partagé Client / Partenaire */
  const split = $(".split");
  if (split) {
    const sides = $$(".side", split);
    const open = (side, o) => {
      side.classList.toggle("is-open", o);
      $(".main", side).setAttribute("aria-expanded", o);
      split.classList.toggle("has-open", sides.some((s) => s.classList.contains("is-open")));
    };
    sides.forEach((side) => {
      const main = $(".main", side);
      main.addEventListener("click", () => { open(side, true); $(".sub", side)?.focus(); });
      // Sur ordinateur, le survol ouvre aussi le choix (comme dans la maquette)
      side.addEventListener("mouseenter", () => { if (matchMedia("(hover: hover) and (min-width: 861px)").matches) open(side, true); });
      side.addEventListener("mouseleave", () => { if (matchMedia("(hover: hover) and (min-width: 861px)").matches && !side.contains(document.activeElement)) open(side, false); });
      side.addEventListener("keydown", (e) => { if (e.key === "Escape") { open(side, false); main.focus(); } });
    });
  }

  /* Réalisations : survol d'une vignette = aperçu dans le grand panneau */
  const real = $(".real");
  if (real) {
    const stages = $$(".stage", real), tiles = $$(".tile", real);
    const show = (key) => {
      stages.forEach((s) => s.classList.toggle("is-active", s.dataset.stage === key));
      tiles.forEach((t) => t.classList.toggle("is-active", t.dataset.stage === key));
    };
    tiles.forEach((t) => { t.addEventListener("mouseenter", () => show(t.dataset.stage)); t.addEventListener("focus", () => show(t.dataset.stage)); });
    // On garde la carte affichée tant que la souris reste dans la section (vignettes + panneau),
    // pour pouvoir cliquer sur « Découvrir la méthode Reussette ».
    real.addEventListener("mouseleave", () => { if (!real.contains(document.activeElement)) show("default"); });
    real.addEventListener("focusout", (e) => { if (!real.contains(e.relatedTarget)) show("default"); });
  }

  /* ---------- Validation des formulaires ---------- */
  const MSG = { valueMissing: "Ce champ est obligatoire.", email: "Entrez une adresse email valide, par exemple nom@domaine.fr.", tel: "Entrez un numéro valide, par exemple 06 12 34 56 78." };
  function check(input) {
    const field = input.closest(".field"); if (!field) return true;
    let msg = "";
    if (input.type === "radio" || input.type === "checkbox") {
      const g = $$(`[name="${input.name}"]`, field);
      if (g.some((i) => i.required) && !g.some((i) => i.checked)) msg = field.dataset.msg || "Choisissez une option.";
    } else if (!input.validity.valid) {
      const v = input.validity;
      msg = v.valueMissing ? (input.dataset.msg || MSG.valueMissing)
        : v.typeMismatch ? (MSG[input.type] || "Format invalide.")
        : v.patternMismatch ? (input.dataset.patternMsg || "Format invalide.")
        : v.rangeUnderflow ? (input.dataset.minMsg || "Valeur trop petite.")
        : "Valeur invalide.";
    }
    field.classList.toggle("is-invalid", !!msg);
    $$("input, textarea, select", field).forEach((i) => i.setAttribute("aria-invalid", !!msg));
    const err = $(".error-msg", field); if (err) err.textContent = msg;
    return !msg;
  }
  function checkAll(scope) {
    const seen = new Set(), bad = [];
    $$("input, textarea, select", scope).forEach((i) => {
      if (i.closest("[hidden]")) return;
      const k = i.type === "radio" || i.type === "checkbox" ? i.name : i.id;
      if (seen.has(k)) return; seen.add(k);
      if (!check(i)) bad.push(i);
    });
    return bad;
  }
  function summary(form, bad) {
    const box = $(".error-summary", form); if (!box) return;
    if (!bad.length) { box.classList.remove("is-visible"); return; }
    $("ul", box).innerHTML = bad.map((i) => {
      const f = i.closest(".field"); const l = f.dataset.label || ($("label, legend, .lbl", f)?.textContent || "").replace("*", "").trim();
      return `<li><a href="#${i.id}">${l}</a> : ${$(".error-msg", f).textContent}</li>`;
    }).join("");
    box.classList.add("is-visible"); box.focus();
  }
  $$("form[data-validate]").forEach((form) => {
    form.setAttribute("novalidate", "");
    form.addEventListener("focusout", (e) => { if (e.target.matches("input:not([type=radio]):not([type=checkbox]), textarea, select") && e.target.value) check(e.target); });
    form.addEventListener("input", (e) => { if (e.target.closest(".field")?.classList.contains("is-invalid")) check(e.target); });
    form.addEventListener("change", (e) => { if (e.target.matches("[type=radio], [type=checkbox]")) check(e.target); });
  });

  /* Champs conditionnels */
  $$("[data-show-when]").forEach((el) => {
    const [name, val] = el.dataset.showWhen.split("=");
    const upd = () => {
      const c = $(`[name="${name}"]:checked`); const show = !!c && c.value === val;
      el.hidden = !show;
      $$("[data-required-when-shown]", el).forEach((i) => { i.required = show; });
    };
    $$(`[name="${name}"]`).forEach((i) => i.addEventListener("change", upd)); upd();
  });

  /* Date minimale = aujourd'hui */
  $$('input[type="date"][data-future]').forEach((d) => { d.min = new Date().toISOString().slice(0, 10); });

  /* Formulaire de devis (une page) */
  const devis = $("#devis-form");
  if (devis) {
    const p = new URLSearchParams(location.search);
    const motif = p.get("offre"); if (motif) { const s = $("#type"); if (s) s.value = motif; }
    devis.addEventListener("submit", (e) => {
      e.preventDefault();
      const bad = checkAll(devis); summary(devis, bad); if (bad.length) return;
      // Démo : on garde la demande pour l'aperçu de l'e-mail de confirmation
      const data = {}; new FormData(devis).forEach((v, k) => { data[k] = v; });
      $$("select", devis).forEach((s) => { if (s.value) data[s.name] = s.options[s.selectedIndex].text; });
      data.sent = new Date().toISOString(); data.source = new URLSearchParams(location.search).get("offre") || "";
      data.ref = "DEV-" + new Date().getFullYear() + "-" + String(Math.floor(1000 + Math.random() * 9000));
      try { sessionStorage.setItem("devis", JSON.stringify(data)); } catch (err) {}
      devis.hidden = true; const ok = $("#devis-ok"); $("#ok-name").textContent = $("#prenom").value.trim(); ok.hidden = false; ok.focus();
      ok.scrollIntoView({ block: "center" });
    });
  }

  /* Avis en 2 étapes */
  const avis = $("#avis-form");
  if (avis) {
    const steps = $$(".avis-step", avis); const dots = $(".step-dots");
    const go = (n) => {
      steps.forEach((s, k) => { s.hidden = k !== n; });
      if (dots) dots.textContent = `Étape ${n + 1} sur ${steps.length}`;
      const h = $("h2", steps[n]); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
      avis.scrollIntoView({ block: "start" });
    };
    avis.addEventListener("click", (e) => {
      if (e.target.closest("[data-next]")) { const bad = checkAll(steps[0]); summary(avis, bad); if (!bad.length) go(1); }
      if (e.target.closest("[data-prev]")) go(0);
    });
    avis.addEventListener("submit", (e) => {
      e.preventDefault();
      const bad = checkAll(steps[1]); summary(avis, bad); if (bad.length) return;
      avis.hidden = true; if (dots) dots.hidden = true; const ok = $("#avis-ok"); ok.hidden = false; ok.focus();
    });
    go(0);
  }
  const LABELS = ["", "Très insatisfait", "Insatisfait", "Correct", "Satisfait", "Très satisfait"];
  $$(".stars").forEach((st) => {
    const wrap = st.closest(".rate"); const out = $(".rate-txt", wrap); const more = $(".grey-box", wrap);
    st.addEventListener("change", (e) => {
      out.textContent = `${e.target.value} sur 5 : ${LABELS[e.target.value]}`;
      if (more) { more.hidden = false; $(".lbl", more).textContent = e.target.value <= 3 ? "Que pourrions-nous améliorer ?" : "Dites-nous en plus !"; }
    });
  });

  /* Formulaires simples (partenaire, démo) */
  $$("form[data-simple]").forEach((f) => f.addEventListener("submit", (e) => {
    e.preventDefault(); const bad = checkAll(f); summary(f, bad); if (bad.length) return;
    f.hidden = true; const ok = $("#" + f.dataset.simple); ok.hidden = false; ok.focus();
  }));
  const demoBtn = $("#demo-err"); if (demoBtn) demoBtn.addEventListener("click", () => { const i = $("#demo-email"); i.value = "tristan@"; check(i); i.focus(); });
})();

/* Bonnes pratiques : bascule e-mail client / équipe */
(function () {
  const f = document.getElementById("mail-frame"); if (!f) return;
  const bs = document.querySelectorAll(".email-tabs button");
  bs.forEach((b) => b.addEventListener("click", () => { bs.forEach((x) => x.setAttribute("aria-pressed", x === b)); f.src = b.dataset.mail; }));
})();
