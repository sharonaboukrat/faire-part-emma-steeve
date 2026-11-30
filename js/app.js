/* ==========================================================================
   FAIRE-PART EMMA & STEEVE — LOGIQUE INTERACTIVE & ANIMATION D'OUVERTURE
   --------------------------------------------------------------------------
   Optimisations :
   - Animation d'ouverture 100% GPU (transform3d + opacity, 60fps fluides).
   - Médaillon Scratch progressif et réaliste (brosse douce de 24px, il faut
     gratter au moins 78% de la surface du médaillon avant l'estompage final).
   - Deux sections de lieux avec gravures (1. Mairie d'Antibes, 2. Château de Nans)
     avec leur adresse et leur bouton « Adresse » (sans lien de site web).
   ========================================================================== */

(function () {
  "use strict";

  var CFG = window.INVITATION || {};

  /* ----------------------------------------------------------------------
     1. INJECTION DES CONTENUS DEPUIS js/config.js
     ---------------------------------------------------------------------- */
  function setText(id, val) {
    var el = document.getElementById(id);
    if (el && typeof val === "string") el.textContent = val;
  }

  function applyConfig() {
    var c = CFG.couple || {};
    var h = CFG.hero || {};
    setText("heroBride", c.bride);
    setText("heroGroom", c.groom);
    setText("heroInvite", h.invite);
    setText("heroDate", c.dateLong);
    setText("heroVenue", h.venue);
    setText("heroPlace", h.place);

    // Compte à rebours
    var cd = CFG.countdown || {};
    setText("cdTitle", cd.title);
    if (Array.isArray(cd.labels)) {
      cd.labels.forEach(function (l, i) { setText("cdLbl" + i, l); });
    }
    setText("cdSign", cd.signature);

    // Médaillon portrait
    var p = CFG.portrait || {};
    var portraitSec = document.getElementById("portraitSection");
    var photoEl = document.getElementById("couplePhoto");
    if (!p.photo) {
      if (portraitSec) portraitSec.hidden = true;
    } else if (photoEl) {
      photoEl.src = p.photo;
      setText("scratchHint", p.hint || "");
    }

    // 1er Lieu : Mairie d'Antibes
    var mLoc = CFG.mairieLocation || {};
    setText("mairieTitle", mLoc.title);
    setText("mairieName", mLoc.name);
    setText("mairieAddress", mLoc.address);
    setText("mairieDesc", mLoc.description);
    var btnMairie = document.getElementById("btnDirectionsMairie");
    if (btnMairie) {
      if (mLoc.buttonLabel) btnMairie.textContent = mLoc.buttonLabel;
      if (mLoc.mapsQuery) btnMairie.href = buildMapsUrl(mLoc.mapsQuery);
    }

    // 2e Lieu : Château de Nans
    var loc = CFG.location || {};
    setText("locTitle", loc.title);
    setText("locName", loc.name);
    setText("locAddress", loc.address);
    setText("locDesc", loc.description);
    var btnChateau = document.getElementById("btnDirectionsChateau");
    if (btnChateau) {
      if (loc.buttonLabel) btnChateau.textContent = loc.buttonLabel;
      if (loc.mapsQuery) btnChateau.href = buildMapsUrl(loc.mapsQuery);
    }

    // The Day (chronologie + gravures)
    var day = CFG.day || {};
    setText("dayTitle", day.title);
    setText("daySubtitle", day.subtitle);
    var tl = document.getElementById("dayTimeline");
    if (tl && Array.isArray(day.steps)) {
      tl.innerHTML = "";
      day.steps.forEach(function (s) {
        var item = document.createElement("div");
        item.className = "timeline-item";
        item.innerHTML =
          '<img class="timeline-icon" src="' + escapeHtml(s.icon || "") + '" alt="" loading="lazy">' +
          '<span class="timeline-dot" aria-hidden="true"></span>' +
          '<div class="timeline-body">' +
            '<p class="timeline-time">' + escapeHtml(s.time || "") + '</p>' +
            '<p class="timeline-name">' + escapeHtml(s.title || "") + '</p>' +
            (s.place ? '<p class="timeline-place">' + escapeHtml(s.place) + '</p>' : '') +
            (s.note ? '<p class="timeline-note">' + escapeHtml(s.note) + '</p>' : '') +
          '</div>';
        tl.appendChild(item);
      });
    }

    // Dress Code & Moodboard
    var dc = CFG.dressCode || {};
    setText("dressStyle", dc.style);
    setText("dressTagline", dc.tagline);
    setText("dressLead", dc.lead);
    setText("dressText", dc.text);
    setText("dressColors", dc.colors);
    if (Array.isArray(dc.moodboard) && dc.moodboard.length > 0) {
      var mbWrap = document.getElementById("moodboardBtnWrap");
      var mbGrid = document.getElementById("moodboardGrid");
      var mbModal = document.getElementById("moodboardModal");
      if (mbWrap && mbGrid && mbModal) {
        mbWrap.hidden = false;
        mbGrid.innerHTML = dc.moodboard.map(function (src) {
          return '<img src="' + escapeHtml(src) + '" alt="Inspiration Dress Code" loading="lazy">';
        }).join("");
        document.getElementById("btnMoodboard").addEventListener("click", function () {
          mbModal.hidden = false;
        });
        document.getElementById("moodboardClose").addEventListener("click", function () {
          mbModal.hidden = true;
        });
        mbModal.addEventListener("click", function (e) {
          if (e.target === mbModal) mbModal.hidden = true;
        });
      }
    }

    // Sections facultatives
    renderOptionalSections();

    // RSVP
    var rsvp = CFG.rsvp || {};
    setText("rsvpTitle", rsvp.title);
    setText("rsvpSubtitle", rsvp.subtitle);
    if (Array.isArray(rsvp.text)) {
      setText("rsvpText1", rsvp.text[0] || "");
      setText("rsvpText2", rsvp.text[1] || "");
    }
    var dlEl = document.getElementById("rsvpDeadline");
    if (dlEl) {
      dlEl.textContent = rsvp.deadline ? ("Réponse souhaitée " + rsvp.deadline) : "";
    }

    // Fin du faire-part
    var cl = CFG.closing || {};
    if (Array.isArray(c.initials) && c.initials.length === 2) {
      setText("closingMonogram", c.initials[0] + " & " + c.initials[1]);
    }
    setText("closingDate", c.dateShort);
    setText("closingLove", cl.withLove);
    setText("closingNames", cl.signature);
    setText("replayBtn", cl.replay);
  }

  function renderOptionalSections() {
    var tr = CFG.transportation;
    var trSec = document.getElementById("transportSection");
    if (tr && tr.enabled && Array.isArray(tr.paragraphs) && tr.paragraphs.length > 0) {
      trSec.hidden = false;
      setText("transTitle", tr.title || "Transports");
      document.getElementById("transBody").innerHTML = tr.paragraphs.map(function (p) {
        return "<p>" + escapeHtml(p) + "</p>";
      }).join("");
      if (tr.button && tr.button.label && tr.button.url) {
        var bw = document.getElementById("transBtnWrap");
        var b = document.getElementById("transBtn");
        bw.hidden = false;
        b.textContent = tr.button.label;
        b.href = tr.button.url;
      }
    }

    var st = CFG.stay;
    var stSec = document.getElementById("staySection");
    if (st && st.enabled && Array.isArray(st.hotels) && st.hotels.length > 0) {
      stSec.hidden = false;
      setText("stayTitle", st.title || "Hébergements");
      setText("stayIntro", st.intro || "");
      document.getElementById("stayHotels").innerHTML = st.hotels.map(function (h) {
        var details = (h.details || []).map(function (d) {
          return '<p class="hotel-detail">' + escapeHtml(d) + '</p>';
        }).join("");
        var btn = h.url
          ? '<div style="margin-top:16px"><a class="stationery-btn" href="' + escapeHtml(h.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(h.buttonLabel || "Réserver") + '</a></div>'
          : '';
        return (
          '<div class="acanthus-card">' +
            '<div class="acanthus-corner acanthus-corner--tl"></div>' +
            '<div class="acanthus-corner acanthus-corner--tr"></div>' +
            '<div class="acanthus-corner acanthus-corner--bl"></div>' +
            '<div class="acanthus-corner acanthus-corner--br"></div>' +
            '<h3 class="hotel-name">' + escapeHtml(h.name || "") + '</h3>' +
            details + btn +
          '</div>'
        );
      }).join("");
    }

    var pr = CFG.practical;
    var prSec = document.getElementById("practicalSection");
    if (pr && pr.enabled && Array.isArray(pr.items) && pr.items.length > 0) {
      prSec.hidden = false;
      setText("pracTitle", pr.title || "Informations pratiques");
      document.getElementById("pracBody").innerHTML = pr.items.map(function (it) {
        return (
          '<div style="margin-bottom:16px">' +
            '<p style="margin:0 0 4px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;font-size:12px">' + escapeHtml(it.title || "") + '</p>' +
            '<p style="margin:0">' + escapeHtml(it.text || "") + '</p>' +
          '</div>'
        );
      }).join("");
    }

    var nt = CFG.note;
    var ntSec = document.getElementById("noteSection");
    if (nt && nt.enabled && Array.isArray(nt.paragraphs) && nt.paragraphs.length > 0) {
      ntSec.hidden = false;
      setText("noteTitle", nt.title || "Un mot des mariés");
      document.getElementById("noteBody").innerHTML = nt.paragraphs.map(function (p) {
        return "<p>" + escapeHtml(p) + "</p>";
      }).join("");
    }
  }

  function buildMapsUrl(query) {
    var q = encodeURIComponent(query);
    var isApple = /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent || "");
    return isApple
      ? ("https://maps.apple.com/?q=" + q)
      : ("https://www.google.com/maps/search/?api=1&query=" + q);
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ----------------------------------------------------------------------
     2. CHAPELET DE PERLES NACRÉES AUTOUR DU MÉDAILLON
     ---------------------------------------------------------------------- */
  function buildPearlFrame() {
    var g = document.getElementById("pearlBorderGroup");
    if (!g) return;
    var ns = "http://www.w3.org/2000/svg";
    var rect = document.createElementNS(ns, "rect");
    rect.setAttribute("x", "18");
    rect.setAttribute("y", "16");
    rect.setAttribute("width", "284");
    rect.setAttribute("height", "328");
    rect.setAttribute("rx", "4");
    rect.setAttribute("fill", "none");
    rect.setAttribute("stroke", "rgba(255,255,255,0.65)");
    rect.setAttribute("stroke-width", "0.8");
    g.appendChild(rect);

    function addPearl(x, y, r) {
      var c = document.createElementNS(ns, "circle");
      c.setAttribute("cx", x);
      c.setAttribute("cy", y);
      c.setAttribute("r", r);
      c.setAttribute("fill", "url(#pearlBead)");
      g.appendChild(c);
    }

    var i, nTop = 10, nSide = 12;
    for (i = 0; i <= nTop; i++) {
      var px = 18 + (284 * i) / nTop;
      var r = (i % 5 === 0) ? 4.6 : 2.4;
      addPearl(px, 16, r);
      addPearl(px, 344, r);
    }
    for (i = 1; i < nSide; i++) {
      var py = 16 + (328 * i) / nSide;
      var rs = (i % 4 === 0) ? 4.4 : 2.4;
      addPearl(18, py, rs);
      addPearl(302, py, rs);
    }
  }

  /* ----------------------------------------------------------------------
     3. L'ANIMATION D'OUVERTURE FLUIDE 60 FPS (SANS FILTRES LOURDS)
     ---------------------------------------------------------------------- */
  var isOpening = false;
  var isOpened = false;
  var openTimeline = null;

  function setupOpeningAnimation() {
    var rig = document.getElementById("openingRig");
    var sealBtn = document.getElementById("waxSealBtn");
    var hint = document.getElementById("touchHint");
    var flapTop = document.getElementById("flapTop");
    var flapBottom = document.getElementById("flapBottom");
    var flapLeft = document.getElementById("flapLeft");
    var flapRight = document.getElementById("flapRight");
    var envInterior = document.getElementById("envInterior");
    var innerWrap = document.getElementById("innerWrap");
    var ribLoopL = document.getElementById("ribLoopL");
    var ribLoopR = document.getElementById("ribLoopR");
    var ribTailL = document.getElementById("ribTailL");
    var ribTailR = document.getElementById("ribTailR");
    var ribKnot = document.getElementById("ribKnot");
    var ribBandL = document.getElementById("ribBandL");
    var ribBandR = document.getElementById("ribBandR");
    var silkLeft = document.getElementById("silkLeft");
    var silkRight = document.getElementById("silkRight");
    var foldTL = document.getElementById("foldTL");
    var foldTR = document.getElementById("foldTR");
    var foldBL = document.getElementById("foldBL");
    var foldBR = document.getElementById("foldBR");
    var diamondHole = document.getElementById("diamondHole");
    var heroContent = document.getElementById("heroContent");

    if (window.gsap) {
      gsap.config({ force3D: true });
    }

    function updateDiamondPolygon(progress) {
      var dx = 18 + progress * 240;
      var dy = 50 + progress * 440;
      var pts = [
        "200," + (400 - dy),
        (200 + dx) + ",400",
        "200," + (400 + dy),
        (200 - dx) + ",400"
      ].join(" ");
      diamondHole.setAttribute("points", pts);
    }

    function resetEnvelopeState() {
      isOpening = false;
      isOpened = false;
      document.body.classList.add("is-locked");
      window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
      rig.classList.remove("is-done");
      sealBtn.classList.remove("is-lifting");

      if (!window.gsap) return;
      gsap.set([flapTop, flapBottom, flapLeft, flapRight], { clearProps: "all" });
      gsap.set(sealBtn, { xPercent: -50, yPercent: -50, x: 0, y: 0, scale: 1, opacity: 1 });
      gsap.set([ribLoopL, ribLoopR, ribTailL, ribTailR, ribKnot, ribBandL, ribBandR], { clearProps: "all" });
      gsap.set([silkLeft, silkRight, foldTL, foldTR, foldBL, foldBR], { clearProps: "all" });
      gsap.set(envInterior, { opacity: 0 });
      gsap.set(innerWrap, { scale: 0.98, opacity: 1 });
      gsap.set(diamondHole, { opacity: 0 });
      gsap.set(heroContent, { opacity: 0, y: 10 });
      if (hint) gsap.set(hint, { opacity: 0.92 });
    }

    // Position initiale propre pour GSAP sur le cachet
    if (window.gsap) {
      gsap.set(sealBtn, { xPercent: -50, yPercent: -50, x: 0, y: 0 });
      gsap.set(innerWrap, { scale: 0.98 });
    }

    function triggerOpen() {
      if (isOpening || isOpened) return;
      isOpening = true;

      tryStartMusicOnGesture();

      if (!window.gsap) {
        rig.classList.add("is-done");
        document.body.classList.remove("is-locked");
        heroContent.style.opacity = "1";
        heroContent.style.transform = "none";
        isOpened = true;
        return;
      }

      var diamondState = { p: 0 };

      openTimeline = gsap.timeline({
        defaults: { ease: "sine.inOut", force3D: true },
        onComplete: function () {
          isOpened = true;
          isOpening = false;
          rig.classList.add("is-done");
          document.body.classList.remove("is-locked");
        }
      });

      // 1. Pression délicate sur le cachet de cire E & S + disparition immédiate de « Toucher pour ouvrir »
      openTimeline
        .to(hint, { opacity: 0, duration: 0.2, ease: "sine.out" }, 0)
        .to(sealBtn, {
          scale: 0.96,
          duration: 0.16,
          ease: "sine.out"
        }, 0)
        .to(sealBtn, {
          scale: 1.0,
          duration: 0.2,
          ease: "sine.inOut",
          onStart: function () { sealBtn.classList.add("is-lifting"); }
        }, 0.16)

        // 2-3. Le rabat supérieur (qui porte le cachet sur sa pointe) remonte vers le haut en une seule pièce,
        //      avec une perspective douce qui garde le cachet visible jusqu'en haut de l'écran (comme à 3.1s -> 4.6s)
        .to(envInterior, {
          opacity: 1,
          duration: 0.4,
          ease: "sine.out"
        }, 0.2)
        .to(flapTop, {
          yPercent: -52,
          scaleY: 0.86,
          duration: 1.4,
          ease: "power2.inOut"
        }, 0.24)
        .to(sealBtn, {
          scaleY: 0.78,
          scaleX: 0.96,
          duration: 1.4,
          ease: "power2.inOut"
        }, 0.24)
        .to(flapTop, {
          yPercent: -68,
          opacity: 0,
          duration: 0.55,
          ease: "power1.in"
        }, 1.45)

        // 4. Dès que la pointe du rabat supérieur dégage le centre, le ruban d'organza apparaît
        //    et les rabats inférieur, gauche et droit s'écartent
        .to(envInterior, {
          opacity: 0,
          duration: 0.75,
          ease: "power1.inOut"
        }, 0.95)
        .to(innerWrap, {
          scale: 1,
          duration: 1.05,
          ease: "power2.out"
        }, 0.75)
        .to(flapBottom, {
          yPercent: 85,
          opacity: 0,
          duration: 1.2,
          ease: "power2.inOut"
        }, 1.1)
        .to(flapLeft, {
          xPercent: -86,
          yPercent: 12,
          opacity: 0,
          duration: 1.2,
          ease: "power2.inOut"
        }, 1.16)
        .to(flapRight, {
          xPercent: 86,
          yPercent: 12,
          opacity: 0,
          duration: 1.2,
          ease: "power2.inOut"
        }, 1.16)

        // 5-6. Le ruban d'organza se dénoue avec fluidité (frames 6.2s -> 9.3s)
        .to(ribLoopL, {
          scaleX: 0.08,
          scaleY: 0.35,
          x: 6,
          opacity: 0,
          duration: 0.68,
          ease: "power2.in"
        }, 2.15)
        .to(ribLoopR, {
          scaleX: 0.08,
          scaleY: 0.35,
          x: -6,
          opacity: 0,
          duration: 0.68,
          ease: "power2.in"
        }, 2.15)
        .to(ribTailL, {
          x: -48,
          y: 32,
          rotation: 12,
          opacity: 0,
          duration: 0.68,
          ease: "power2.in"
        }, 2.22)
        .to(ribTailR, {
          x: 48,
          y: 32,
          rotation: -12,
          opacity: 0,
          duration: 0.68,
          ease: "power2.in"
        }, 2.22)
        .to(ribKnot, {
          scaleX: 0.38,
          scaleY: 0.55,
          opacity: 0,
          duration: 0.48,
          ease: "power2.in"
        }, 2.52)

        // 7. Le voile de soie et le papier s'ouvrent en losange depuis le centre (frames 9.3s -> 10.8s)
        .to(diamondHole, { opacity: 1, duration: 0.2 }, 2.62)
        .to(diamondState, {
          p: 1,
          duration: 1.28,
          ease: "power2.inOut",
          onUpdate: function () { updateDiamondPolygon(diamondState.p); }
        }, 2.65)
        .to(ribBandL, {
          x: -230,
          opacity: 0,
          duration: 1.1,
          ease: "power2.inOut"
        }, 2.65)
        .to(ribBandR, {
          x: 230,
          opacity: 0,
          duration: 1.1,
          ease: "power2.inOut"
        }, 2.65)
        .to(silkLeft, {
          xPercent: -98,
          rotation: -5,
          opacity: 0,
          duration: 1.32,
          ease: "power2.inOut"
        }, 2.68)
        .to(silkRight, {
          xPercent: 98,
          rotation: 5,
          opacity: 0,
          duration: 1.32,
          ease: "power2.inOut"
        }, 2.68)
        .to(foldTL, {
          xPercent: -95,
          yPercent: -42,
          rotation: -8,
          opacity: 0,
          duration: 1.28,
          ease: "power2.inOut"
        }, 2.72)
        .to(foldTR, {
          xPercent: 95,
          yPercent: -42,
          rotation: 8,
          opacity: 0,
          duration: 1.28,
          ease: "power2.inOut"
        }, 2.72)
        .to(foldBL, {
          xPercent: -95,
          yPercent: 42,
          rotation: 8,
          opacity: 0,
          duration: 1.28,
          ease: "power2.inOut"
        }, 2.76)
        .to(foldBR, {
          xPercent: 95,
          yPercent: 42,
          rotation: -8,
          opacity: 0,
          duration: 1.28,
          ease: "power2.inOut"
        }, 2.76)
        .to(diamondHole, { opacity: 0, duration: 0.35 }, 3.65)

        // 8. Apparition délicate d'Emma & Steeve au cœur du cartouche (frame 12.4s)
        .to(heroContent, {
          opacity: 1,
          y: 0,
          duration: 0.95,
          ease: "power2.out"
        }, 3.48);
    }

    sealBtn.addEventListener("click", triggerOpen);

    var replayBtn = document.getElementById("replayBtn");
    if (replayBtn) {
      replayBtn.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
        setTimeout(function () {
          resetEnvelopeState();
        }, 550);
      });
    }
  }

  /* ----------------------------------------------------------------------
     4. COMPTE À REBOURS JUSQU'AU VENDREDI 20 AOÛT 2027 (17h00)
     ---------------------------------------------------------------------- */
  function setupCountdown() {
    var iso = (CFG.couple && CFG.couple.weddingDateISO) || "2027-08-20T17:00:00+02:00";
    var target = new Date(iso).getTime();
    var elD = document.getElementById("cdDays");
    var elH = document.getElementById("cdHours");
    var elM = document.getElementById("cdMinutes");
    var elS = document.getElementById("cdSeconds");
    if (!elD || !elH || !elM || !elS) return;

    function tick() {
      var now = Date.now();
      var diff = Math.max(0, target - now);
      var totalSec = Math.floor(diff / 1000);
      var days = Math.floor(totalSec / 86400);
      var hours = Math.floor((totalSec % 86400) / 3600);
      var mins = Math.floor((totalSec % 3600) / 60);
      var secs = totalSec % 60;

      elD.textContent = String(days);
      elH.textContent = hours < 10 ? "0" + hours : String(hours);
      elM.textContent = mins < 10 ? "0" + mins : String(mins);
      elS.textContent = secs < 10 ? "0" + secs : String(secs);
    }

    tick();
    setInterval(tick, 1000);
  }

  /* ----------------------------------------------------------------------
     5. MÉDAILLON OVALE À GRATTER — VRAI GRATTAGE PROGRESSIF & NATUREL
     ---------------------------------------------------------------------- */
  function setupScratchMedallion() {
    var canvas = document.getElementById("scratchCanvas");
    var hint = document.getElementById("scratchHint");
    var p = CFG.portrait || {};
    if (!canvas) return;
    if (p.scratch === false) {
      canvas.classList.add("is-cleared");
      if (hint) hint.classList.add("is-hidden");
      return;
    }

    var ctx = canvas.getContext("2d", { willReadFrequently: true });
    var W = canvas.width;
    var H = canvas.height;

    function drawFoil() {
      ctx.globalCompositeOperation = "source-over";
      var g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, "#f5f1eb");
      g.addColorStop(0.32, "#e4ddd3");
      g.addColorStop(0.55, "#fbf9f5");
      g.addColorStop(0.78, "#d4cbc0");
      g.addColorStop(1, "#efeae2");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      var rg = ctx.createRadialGradient(W * 0.38, H * 0.32, 10, W * 0.5, H * 0.5, W * 0.65);
      rg.addColorStop(0, "rgba(255,255,255,0.7)");
      rg.addColorStop(1, "rgba(150,140,128,0.18)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);

      // Liseré interne ovale
      ctx.strokeStyle = "rgba(120, 110, 100, 0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(W / 2, H / 2, W * 0.43, H * 0.43, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Libellé calligraphique au centre
      ctx.fillStyle = "#48403a";
      ctx.font = "italic 44px 'Pinyon Script', 'Cormorant Garamond', serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(p.scratchLabel || "Gratter", W / 2, H * 0.53);
    }

    drawFoil();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        if (!isCleared && strokeCount === 0) drawFoil();
      });
    }

    var isDrawing = false;
    var isCleared = false;
    var lastPt = null;
    var strokeCount = 0;

    function getPos(e) {
      var rect = canvas.getBoundingClientRect();
      var clientX = e.touches && e.touches.length ? e.touches[0].clientX : e.clientX;
      var clientY = e.touches && e.touches.length ? e.touches[0].clientY : e.clientY;
      return {
        x: ((clientX - rect.left) / rect.width) * W,
        y: ((clientY - rect.top) / rect.height) * H
      };
    }

    // Brosse de grattage réaliste (rayon modéré de 22px avec bords texturés,
    // pour que l'invité gratte véritablement la zone qu'il touche sans auto-complétion précoce)
    function scratchAt(pt) {
      if (isCleared) return;
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 36;
      ctx.beginPath();
      if (lastPt) {
        ctx.moveTo(lastPt.x, lastPt.y);
        ctx.lineTo(pt.x, pt.y);
      } else {
        ctx.arc(pt.x, pt.y, 18, 0, Math.PI * 2);
      }
      ctx.stroke();
      ctx.restore();

      lastPt = pt;
      strokeCount++;
      if (strokeCount === 6 && hint) {
        hint.classList.add("is-hidden");
      }
      // On ne vérifie l'effacement complet qu'après un vrai grattage prolongé (> 82% de l'ovale)
      if (strokeCount > 45 && strokeCount % 16 === 0) {
        checkCleared();
      }
    }

    function checkCleared() {
      var rx = W * 0.36;
      var ry = H * 0.36;
      var cx = W * 0.5;
      var cy = H * 0.5;
      var data = ctx.getImageData(0, 0, W, H).data;
      var clear = 0;
      var total = 0;
      for (var y = 40; y < H - 40; y += 8) {
        for (var x = 40; x < W - 40; x += 8) {
          var nx = (x - cx) / rx;
          var ny = (y - cy) / ry;
          if (nx * nx + ny * ny <= 1) {
            total++;
            var a = data[(y * W + x) * 4 + 3];
            if (a < 80) clear++;
          }
        }
      }
      // Seulement quand 82% de l'intérieur de l'ovale a réellement été gratté par l'invité
      if (total > 0 && clear / total > 0.82) {
        isCleared = true;
        canvas.classList.add("is-cleared");
      }
    }

    canvas.addEventListener("pointerdown", function (e) {
      isDrawing = true;
      lastPt = null;
      if (canvas.setPointerCapture && e.pointerId !== undefined) {
        try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      }
      scratchAt(getPos(e));
    });
    canvas.addEventListener("pointermove", function (e) {
      if (!isDrawing) return;
      scratchAt(getPos(e));
    });
    window.addEventListener("pointerup", function () {
      isDrawing = false;
      lastPt = null;
    });
  }

  /* ----------------------------------------------------------------------
     6. RSVP — OUVERTURE DE LA PETITE ENVELOPPE & ENVOI RÉEL DES RÉPONSES
     ---------------------------------------------------------------------- */
  function setupRsvp() {
    var miniEnv = document.getElementById("rsvpMiniEnvelope");
    var tapLabel = document.getElementById("rsvpTapLabel");
    var formCard = document.getElementById("rsvpFormCard");
    var form = document.getElementById("rsvpForm");
    var details = document.getElementById("rsvpAttendanceDetails");
    var statusEl = document.getElementById("rsvpStatus");
    var submitBtn = document.getElementById("rsvpSubmitBtn");

    function openRsvpCard() {
      if (!formCard.hidden) return;
      formCard.hidden = false;
      miniEnv.setAttribute("aria-expanded", "true");
      if (tapLabel) tapLabel.style.display = "none";
      if (window.gsap) {
        gsap.fromTo(formCard,
          { opacity: 0, y: -14, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.65, ease: "power2.out" }
        );
      }
    }

    if (miniEnv) {
      miniEnv.addEventListener("click", openRsvpCard);
      miniEnv.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openRsvpCard();
        }
      });
    }
    if (tapLabel) tapLabel.addEventListener("click", openRsvpCard);

    if (form && details) {
      form.querySelectorAll('input[name="presence"]').forEach(function (radio) {
        radio.addEventListener("change", function () {
          var isAttending = radio.value.indexOf("Oui") === 0 && radio.checked;
          if (!isAttending && radio.checked) {
            details.classList.add("is-disabled");
          } else {
            details.classList.remove("is-disabled");
          }
        });
      });
    }

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var rsvpCfg = CFG.rsvp || {};
        var formData = new FormData(form);
        var urlEncoded = new URLSearchParams(formData).toString();

        submitBtn.disabled = true;
        statusEl.textContent = "Transmission de votre réponse…";

        if (rsvpCfg.endpoint) {
          fetch(rsvpCfg.endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
            body: urlEncoded
          }).then(function (res) {
            if (!res.ok && res.type !== "opaque") throw new Error("HTTP " + res.status);
            onRsvpSuccess();
          }).catch(function () {
            onRsvpError();
          });
          return;
        }

        fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: urlEncoded
        }).then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          onRsvpSuccess();
        }).catch(function () {
          onRsvpError();
        });
      });
    }

    function onRsvpSuccess() {
      statusEl.textContent = "Merci infiniment. Votre réponse a bien été enregistrée.";
      submitBtn.textContent = "Réponse envoyée";
    }

    function onRsvpError() {
      submitBtn.disabled = false;
      statusEl.textContent =
        "La connexion au serveur de réponses n’est pas encore active (voir le guide de mise en ligne).";
    }
  }

  /* ----------------------------------------------------------------------
     7. APPARITION DOUCE DES SECTIONS AU DÉFILEMENT
     ---------------------------------------------------------------------- */
  function setupScrollReveal() {
    var els = document.querySelectorAll(".reveal");
    var sp = new URLSearchParams(location.search);
    if (sp.get("open") === "1" || !("IntersectionObserver" in window)) {
      els.forEach(function (el) {
        el.style.transition = "none";
        el.classList.add("is-inview");
      });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-inview");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ----------------------------------------------------------------------
     8. MUSIQUE DE FOND OPTIONNELLE
     ---------------------------------------------------------------------- */
  var audioEl = null;

  function setupMusic() {
    var m = CFG.music || {};
    var btn = document.getElementById("audioToggle");
    if (!m.src || !btn) return;

    audioEl = new Audio(m.src);
    audioEl.loop = true;
    audioEl.volume = typeof m.volume === "number" ? m.volume : 0.55;
    btn.hidden = false;

    var iconOn = document.getElementById("audioIconOn");
    var iconOff = document.getElementById("audioIconOff");

    function syncIcon() {
      var playing = audioEl && !audioEl.paused;
      if (iconOn) iconOn.style.display = playing ? "block" : "none";
      if (iconOff) iconOff.style.display = playing ? "none" : "block";
    }

    btn.addEventListener("click", function () {
      if (!audioEl) return;
      if (audioEl.paused) {
        audioEl.play().then(syncIcon).catch(function () {});
      } else {
        audioEl.pause();
        syncIcon();
      }
    });
  }

  function tryStartMusicOnGesture() {
    var m = CFG.music || {};
    var btn = document.getElementById("audioToggle");
    if (!audioEl || !m.autoplayOnOpen) return;
    if (btn) btn.classList.add("is-visible");
    audioEl.play().catch(function () {});
  }

  /* ----------------------------------------------------------------------
     INITIALISATION
     ---------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    applyConfig();
    buildPearlFrame();
    setupCountdown();
    setupScratchMedallion();
    setupRsvp();
    setupScrollReveal();
    setupMusic();
    setupOpeningAnimation();

    var sp = new URLSearchParams(location.search);
    if (sp.get("open") === "1") {
      document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-inview"); });
      var rig = document.getElementById("openingRig");
      if (rig) rig.classList.add("is-done");
      document.body.classList.remove("is-locked");
      var hc = document.getElementById("heroContent");
      if (hc) { hc.style.opacity = "1"; hc.style.transform = "none"; }
      if (sp.get("rsvp") === "1") {
        var fc = document.getElementById("rsvpFormCard");
        if (fc) fc.hidden = false;
      }
      if (sp.get("scratch") === "0") {
        var sc = document.getElementById("scratchCanvas");
        if (sc) sc.classList.add("is-cleared");
      }
    } else if (sp.get("step")) {
      var btn = document.getElementById("waxSealBtn");
      if (btn) btn.click();
      if (openTimeline) openTimeline.pause(parseFloat(sp.get("step")));
      document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-inview"); });
    } else {
      // Sur navigateur headless ou sans scroll, déclencher le premier niveau visible
      setTimeout(function () {
        document.querySelectorAll(".reveal").forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.top < window.innerHeight * 1.1) el.classList.add("is-inview");
        });
      }, 150);
    }
  });
})();
