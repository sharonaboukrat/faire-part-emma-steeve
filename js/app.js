/* ==========================================================================
   FAIRE-PART EMMA & STEEVE — LOGIQUE INTERACTIVE & ANIMATION D'OUVERTURE
   --------------------------------------------------------------------------
   Chronologie calquée image par image sur la vidéo de référence :
   1. Toucher sur le cachet de cire E & S.
   2. Pression tactile du cachet + léger frémissement du rabat supérieur.
   3. Le rabat supérieur (et son cachet) se soulève en perspective 3D, dévoilant
      l'intérieur sombre de l'enveloppe et le faire-part enveloppé de soie et
      noué par un ruban d'organza satiné.
   4. Les rabats inférieur, gauche et droit s'écartent avec leurs ombres portées.
   5. Le nœud du ruban se dénoue (les boucles se rétractent dans le nœud, les
      pans glissent et s'effacent).
   6. Le voile d'organza et les quatre volets de papier s'ouvrent en losange
      depuis le centre, découvrant la carte principale et ses roses gaufrées.
   7. Apparition calligraphique délicate d'Emma & Steeve et déverrouillage du
      défilement vertical.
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
    setText("heroTogether", h.together);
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

    // Location
    var loc = CFG.location || {};
    setText("locTitle", loc.title);
    setText("locName", loc.name);
    setText("locAddress", loc.address);
    var siteEl = document.getElementById("locWebsite");
    if (siteEl && loc.website) {
      siteEl.href = loc.website;
      siteEl.textContent = loc.website.replace(/^https?:\/\//, "").replace(/\/$/, "");
    }
    var btnChateau = document.getElementById("btnDirectionsChateau");
    if (btnChateau && loc.mapsQuery) {
      btnChateau.href = buildMapsUrl(loc.mapsQuery);
    }
    var btnMairie = document.getElementById("btnDirectionsMairie");
    if (btnMairie && loc.mairie) {
      var qMairie = loc.mairie.address
        ? (loc.mairie.label + ", " + loc.mairie.address)
        : (loc.mairie.mapsQuery || "Mairie d'Antibes, 06600 Antibes, France");
      btnMairie.href = buildMapsUrl(qMairie);
      btnMairie.textContent = "Itinéraire — " + (loc.mairie.label || "Mairie d’Antibes");
    }

    // The Day (chronologie + gravures)
    var day = CFG.day || {};
    setText("dayTitle", day.title);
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

    // Dress Code & Moodboard (masqué tant que vide)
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

    // Sections facultatives (affichées uniquement si activées ET renseignées)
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
    // Transportation
    var tr = CFG.transportation;
    var trSec = document.getElementById("transportSection");
    if (tr && tr.enabled && Array.isArray(tr.paragraphs) && tr.paragraphs.length > 0) {
      trSec.hidden = false;
      setText("transTitle", tr.title || "Transportation");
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

    // Where to Stay
    var st = CFG.stay;
    var stSec = document.getElementById("staySection");
    if (st && st.enabled && Array.isArray(st.hotels) && st.hotels.length > 0) {
      stSec.hidden = false;
      setText("stayTitle", st.title || "Where to Stay");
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

    // Informations pratiques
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

    // Mot des mariés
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
     2. CHAPELET DE PERLES NACRÉES AUTOUR DU MÉDAILLON (SVG dynamique)
     ---------------------------------------------------------------------- */
  function buildPearlFrame() {
    var g = document.getElementById("pearlBorderGroup");
    if (!g) return;
    var ns = "http://www.w3.org/2000/svg";
    // Filet fin d'encadrement + perles espacées comme sur les frames 14.6s - 17.0s
    var rect = document.createElementNS(ns, "rect");
    rect.setAttribute("x", "18");
    rect.setAttribute("y", "16");
    rect.setAttribute("width", "284");
    rect.setAttribute("height", "328");
    rect.setAttribute("rx", "4");
    rect.setAttribute("fill", "none");
    rect.setAttribute("stroke", "rgba(255,255,255,0.42)");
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

    // Perles le long des 4 côtés (alternance petites perles et perles maîtresses)
    var i, nTop = 10, nSide = 12;
    for (i = 0; i <= nTop; i++) {
      var px = 18 + (284 * i) / nTop;
      var r = (i % 5 === 0) ? 4.8 : 2.5;
      addPearl(px, 16, r);
      addPearl(px, 344, r);
    }
    for (i = 1; i < nSide; i++) {
      var py = 16 + (328 * i) / nSide;
      var rs = (i % 4 === 0) ? 4.6 : 2.5;
      addPearl(18, py, rs);
      addPearl(302, py, rs);
    }
  }

  /* ----------------------------------------------------------------------
     3. L'ANIMATION D'OUVERTURE CINÉMATOGRAPHIQUE (8 ÉTAPES)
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

    function updateDiamondPolygon(progress) {
      // progress 0 -> 1 : losange qui s'élargit du centre (200,400) jusqu'aux bords
      var dx = 20 + progress * 240;
      var dy = 55 + progress * 440;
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

      if (!window.gsap) return;
      gsap.set([flapTop, flapBottom, flapLeft, flapRight, sealBtn], { clearProps: "all" });
      gsap.set([ribLoopL, ribLoopR, ribTailL, ribTailR, ribKnot, ribBandL, ribBandR], { clearProps: "all" });
      gsap.set([silkLeft, silkRight, foldTL, foldTR, foldBL, foldBR], { clearProps: "all" });
      gsap.set(envInterior, { opacity: 0 });
      gsap.set(innerWrap, { scale: 0.96, opacity: 1 });
      gsap.set(diamondHole, { opacity: 0 });
      gsap.set(heroContent, { opacity: 0, y: 12 });
      if (hint) gsap.set(hint, { opacity: 0.78 });
    }

    function triggerOpen() {
      if (isOpening || isOpened) return;
      isOpening = true;

      // Démarrer la musique si configurée
      tryStartMusicOnGesture();

      // Fallback accessible si GSAP n'est pas chargé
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
        defaults: { ease: "power2.inOut" },
        onComplete: function () {
          isOpened = true;
          isOpening = false;
          rig.classList.add("is-done");
          document.body.classList.remove("is-locked");
          var bride = (CFG.couple && CFG.couple.bride) || "Emma";
          var groom = (CFG.couple && CFG.couple.groom) || "Steeve";
          document.title = bride + " & " + groom + " — 20.08.2027";
        }
      });

      // 1-2. L'invité touche le cachet : pression tactile + disparition de l'indication
      openTimeline
        .to(hint, { opacity: 0, duration: 0.25, ease: "power1.out" }, 0)
        .to(sealBtn, {
          scale: 0.93,
          duration: 0.22,
          ease: "power2.out"
        }, 0)
        .to(sealBtn, {
          scale: 1.03,
          duration: 0.28,
          ease: "back.out(2)"
        }, 0.22)

        // 3. Le rabat supérieur se soulève naturellement vers le haut avec le cachet
        //    (comme entre 2.5s et 4.8s dans la vidéo)
        .to(envInterior, {
          opacity: 1,
          duration: 0.7,
          ease: "power1.out"
        }, 0.35)
        .to(flapTop, {
          rotationX: 62,
          yPercent: -78,
          scaleY: 0.72,
          duration: 1.55,
          ease: "power2.inOut"
        }, 0.42)
        .to(sealBtn, {
          y: -255,
          rotationX: 52,
          scaleY: 0.56,
          scaleX: 0.94,
          duration: 1.55,
          ease: "power2.inOut"
        }, 0.42)
        // Le rabat supérieur finit de glisser hors champ en haut (4.5s -> 5.1s)
        .to([flapTop, sealBtn], {
          yPercent: -140,
          opacity: 0,
          duration: 0.65,
          ease: "power2.in"
        }, 1.82)

        // 4. L'intérieur de l'enveloppe révèle le faire-part ; les rabats inférieur
        //    et latéraux s'écartent progressivement (4.2s -> 6.0s)
        .to(innerWrap, {
          scale: 1,
          duration: 1.2,
          ease: "power2.out"
        }, 0.75)
        .to(flapBottom, {
          yPercent: 72,
          opacity: 0,
          duration: 1.35,
          ease: "power2.inOut"
        }, 1.45)
        .to(flapLeft, {
          xPercent: -78,
          yPercent: 18,
          opacity: 0,
          duration: 1.35,
          ease: "power2.inOut"
        }, 1.55)
        .to(flapRight, {
          xPercent: 78,
          yPercent: 18,
          opacity: 0,
          duration: 1.35,
          ease: "power2.inOut"
        }, 1.55)
        .to(envInterior, {
          opacity: 0,
          duration: 0.8
        }, 2.15)

        // 5-6. Le papier entouré de son ruban d'organza est maintenant au premier plan.
        //      Le ruban se dénoue de manière réaliste (frames 7.5s -> 9.2s) :
        //      les boucles se resserrent vers le nœud, les pans glissent, puis les deux
        //      brins s'écartent de part et d'autre.
        .to(ribLoopL, {
          scaleX: 0.08,
          scaleY: 0.32,
          x: 6,
          opacity: 0,
          duration: 0.78,
          ease: "power2.in"
        }, 2.65)
        .to(ribLoopR, {
          scaleX: 0.08,
          scaleY: 0.32,
          x: -6,
          opacity: 0,
          duration: 0.78,
          ease: "power2.in"
        }, 2.65)
        .to(ribTailL, {
          x: -55,
          y: 35,
          rotation: 14,
          opacity: 0,
          duration: 0.75,
          ease: "power2.in"
        }, 2.75)
        .to(ribTailR, {
          x: 55,
          y: 35,
          rotation: -14,
          opacity: 0,
          duration: 0.75,
          ease: "power2.in"
        }, 2.75)
        .to(ribKnot, {
          scaleX: 0.4,
          scaleY: 0.55,
          opacity: 0,
          duration: 0.55,
          ease: "power2.in"
        }, 3.1)

        // 7. Le papier et son voile de soie se déplient en losange depuis le centre
        //    (frames 8.8s -> 11.2s) tandis que les brins du ruban glissent sur les côtés
        .to(diamondHole, { opacity: 1, duration: 0.25 }, 3.2)
        .to(diamondState, {
          p: 1,
          duration: 1.45,
          ease: "power2.inOut",
          onUpdate: function () { updateDiamondPolygon(diamondState.p); }
        }, 3.25)
        .to(ribBandL, {
          x: -230,
          opacity: 0,
          duration: 1.25,
          ease: "power2.inOut"
        }, 3.25)
        .to(ribBandR, {
          x: 230,
          opacity: 0,
          duration: 1.25,
          ease: "power2.inOut"
        }, 3.25)
        .to(silkLeft, {
          xPercent: -96,
          rotation: -6,
          opacity: 0,
          duration: 1.5,
          ease: "power2.inOut"
        }, 3.28)
        .to(silkRight, {
          xPercent: 96,
          rotation: 6,
          opacity: 0,
          duration: 1.5,
          ease: "power2.inOut"
        }, 3.28)
        .to(foldTL, {
          xPercent: -92,
          yPercent: -45,
          rotation: -10,
          opacity: 0,
          duration: 1.45,
          ease: "power2.inOut"
        }, 3.32)
        .to(foldTR, {
          xPercent: 92,
          yPercent: -45,
          rotation: 10,
          opacity: 0,
          duration: 1.45,
          ease: "power2.inOut"
        }, 3.32)
        .to(foldBL, {
          xPercent: -92,
          yPercent: 45,
          rotation: 10,
          opacity: 0,
          duration: 1.45,
          ease: "power2.inOut"
        }, 3.38)
        .to(foldBR, {
          xPercent: 92,
          yPercent: 45,
          rotation: -10,
          opacity: 0,
          duration: 1.45,
          ease: "power2.inOut"
        }, 3.38)
        .to(diamondHole, { opacity: 0, duration: 0.45 }, 4.35)

        // 8. La typographie calligraphique d'Emma & Steeve apparaît avec délicatesse
        //    au cœur du cartouche floral (frame 12.0s)
        .to(heroContent, {
          opacity: 1,
          y: 0,
          duration: 1.15,
          ease: "power2.out"
        }, 4.15);
    }

    sealBtn.addEventListener("click", triggerOpen);

    // Interaction de fin : refermer l'invitation et revivre l'ouverture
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
     5. MÉDAILLON OVALE À GRATTER (« Scratch » comme à 14.6s - 16.5s)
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

    var ctx = canvas.getContext("2d");
    var W = canvas.width;
    var H = canvas.height;

    // Feuille nacrée argentée avec le mot calligraphique « Scratch »
    function drawFoil() {
      ctx.globalCompositeOperation = "source-over";
      var g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, "#ded7de");
      g.addColorStop(0.35, "#c5bcc5");
      g.addColorStop(0.55, "#ebe4ea");
      g.addColorStop(0.8, "#b0a6b0");
      g.addColorStop(1, "#d5cdd5");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // Reflets satinés doux
      var rg = ctx.createRadialGradient(W * 0.38, H * 0.32, 10, W * 0.5, H * 0.5, W * 0.65);
      rg.addColorStop(0, "rgba(255,255,255,0.5)");
      rg.addColorStop(1, "rgba(115,104,115,0.15)");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);

      // Liseré interne ovale
      ctx.strokeStyle = "rgba(92, 82, 92, 0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(W / 2, H / 2, W * 0.43, H * 0.43, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Libellé calligraphique « Scratch » au centre (exactement comme à 14.6s)
      ctx.fillStyle = "#3b333c";
      ctx.font = "italic 46px 'Pinyon Script', 'Cormorant Garamond', serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(p.scratchLabel || "Scratch", W / 2, H * 0.54);
    }

    drawFoil();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        if (!isCleared) drawFoil();
      });
    }

    var isDrawing = false;
    var isCleared = false;
    var lastPt = null;
    var strokeCount = 0;

    function getPos(e) {
      var rect = canvas.getBoundingClientRect();
      var clientX = e.touches ? e.touches[0].clientX : e.clientX;
      var clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: ((clientX - rect.left) / rect.width) * W,
        y: ((clientY - rect.top) / rect.height) * H
      };
    }

    function scratchAt(pt) {
      if (isCleared) return;
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 56;
      ctx.beginPath();
      if (lastPt) {
        ctx.moveTo(lastPt.x, lastPt.y);
        ctx.lineTo(pt.x, pt.y);
      } else {
        ctx.arc(pt.x, pt.y, 28, 0, Math.PI * 2);
      }
      ctx.stroke();
      lastPt = pt;
      strokeCount++;
      if (strokeCount % 8 === 0) checkCleared();
    }

    function checkCleared() {
      var data = ctx.getImageData(W * 0.2, H * 0.2, W * 0.6, H * 0.6).data;
      var clear = 0;
      var total = 0;
      for (var i = 3; i < data.length; i += 32) {
        total++;
        if (data[i] < 90) clear++;
      }
      if (clear / total > 0.42) {
        isCleared = true;
        canvas.classList.add("is-cleared");
        if (hint) hint.classList.add("is-hidden");
      }
    }

    canvas.addEventListener("pointerdown", function (e) {
      isDrawing = true;
      lastPt = null;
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
          { opacity: 0, y: -18, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.75, ease: "power2.out" }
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

    // Griser les détails si l'invité coche « À regret »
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

        // 1) Si un endpoint externe (ex. Google Apps Script / Webhook) est renseigné :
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

        // 2) Par défaut : Netlify Forms (POST sur "/" avec form-name=rsvp-emma-steeve)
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
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-inview"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-inview");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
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

    // Paramètre d'aperçu ?open=1 ou ?step=<secondes> pour inspection directe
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
    }
  });
})();
