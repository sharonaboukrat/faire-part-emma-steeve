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
    setText("mairieTime", mLoc.time || "");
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
    setText("locTime", loc.time || "");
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
    var ribFull = document.getElementById("ribFull");
    var ribCanvas = document.getElementById("ribbonCanvas");
    var ribCtx = ribCanvas ? ribCanvas.getContext("2d") : null;
    var silkLeft = document.getElementById("silkLeft");
    var silkRight = document.getElementById("silkRight");
    var foldTL = document.getElementById("foldTL");
    var foldTR = document.getElementById("foldTR");
    var foldBL = document.getElementById("foldBL");
    var foldBR = document.getElementById("foldBR");
    var diamondHole = document.getElementById("diamondHole");
    var heroContent = document.getElementById("heroContent");

    var ribState = {
      pullR: 0,
      loopR: 1,
      knotLoose: 0,
      loopL: 1,
      unrollL: 0,
      slideOut: 0,
      alpha: 1
    };

    function bezierPt(p0, p1, p2, p3, t) {
      var u = 1 - t;
      var tt = t * t, uu = u * u;
      var uuu = uu * u, ttt = tt * t;
      return {
        x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
        y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y
      };
    }

    // Dessine un ruban de satin champagne souple le long d'une courbe de Bézier cubique (ombre, plis, reflets et lisières)
    function drawSatinStrip(ctx, p0, p1, p2, p3, wStart, wEnd, opts) {
      opts = opts || {};
      var steps = opts.steps || 34;
      var pts = [];
      var leftPts = [];
      var rightPts = [];
      var i, t;
      for (i = 0; i <= steps; i++) {
        t = i / steps;
        pts.push(bezierPt(p0, p1, p2, p3, t));
      }
      for (i = 0; i <= steps; i++) {
        t = i / steps;
        var prev = pts[Math.max(0, i - 1)];
        var next = pts[Math.min(steps, i + 1)];
        var dx = next.x - prev.x;
        var dy = next.y - prev.y;
        var len = Math.hypot(dx, dy) || 1;
        var nx = -dy / len;
        var ny = dx / len;
        var w = (wStart + (wEnd - wStart) * t) * 0.5;
        // Légère ondulation de pli satiné si demandée
        if (opts.ripple) {
          w *= (1 + 0.08 * Math.sin(t * Math.PI * 3 + opts.ripple));
        }
        leftPts.push({ x: pts[i].x + nx * w, y: pts[i].y + ny * w });
        rightPts.push({ x: pts[i].x - nx * w, y: pts[i].y - ny * w });
      }

      function traceRibbonPath(ox, oy) {
        ctx.beginPath();
        ctx.moveTo(leftPts[0].x + ox, leftPts[0].y + oy);
        for (i = 1; i <= steps; i++) {
          ctx.lineTo(leftPts[i].x + ox, leftPts[i].y + oy);
        }
        if (opts.notchedTip) {
          var tipMid = pts[steps];
          var prevMid = pts[steps - 2];
          var tdx = tipMid.x - prevMid.x;
          var tdy = tipMid.y - prevMid.y;
          var tlen = Math.hypot(tdx, tdy) || 1;
          ctx.lineTo(tipMid.x - (tdx / tlen) * 10 + ox, tipMid.y - (tdy / tlen) * 10 + oy);
        }
        for (i = steps; i >= 0; i--) {
          ctx.lineTo(rightPts[i].x + ox, rightPts[i].y + oy);
        }
        ctx.closePath();
      }

      // 1. Ombre portée douce sur le voile d'organza
      ctx.save();
      ctx.globalAlpha *= (opts.shadowAlpha !== undefined ? opts.shadowAlpha : 0.22);
      traceRibbonPath(opts.shadowX || 2, opts.shadowY || 8);
      ctx.fillStyle = "rgba(104, 82, 62, 0.72)";
      ctx.fill();
      ctx.restore();

      // 2. Corps du ruban en satin champagne-ivoire avec dégradé de plis et reflets nacrés
      ctx.save();
      traceRibbonPath(0, 0);
      var grad;
      if (opts.gradVertical) {
        grad = ctx.createLinearGradient(0, p0.y - wStart * 0.6, 0, p3.y + wEnd * 0.6);
      } else {
        grad = ctx.createLinearGradient(p0.x, p0.y, p3.x, p3.y);
      }
      var dark = opts.dark || "#cfc0a8";
      var mid = opts.mid || "#efe5d5";
      var light = opts.light || "#fbf6ec";
      grad.addColorStop(0, opts.startDark ? dark : mid);
      grad.addColorStop(0.28, light);
      grad.addColorStop(0.55, mid);
      grad.addColorStop(0.80, light);
      grad.addColorStop(1, opts.endDark ? dark : mid);
      ctx.fillStyle = grad;
      ctx.fill();

      // 3. Reflets soyeux multi-plis au cœur du satin (doux et réalistes, sans trait dur)
      var sheenOffsets = [0.34, 0.56, 0.72];
      var sheenAlphas = [0.16, 0.28, 0.14];
      for (var sIdx = 0; sIdx < sheenOffsets.length; sIdx++) {
        var f = sheenOffsets[sIdx];
        ctx.beginPath();
        for (i = 0; i <= steps; i++) {
          var cx = leftPts[i].x * f + rightPts[i].x * (1 - f);
          var cy = leftPts[i].y * f + rightPts[i].y * (1 - f);
          if (i === 0) ctx.moveTo(cx, cy);
          else ctx.lineTo(cx, cy);
        }
        ctx.strokeStyle = "rgba(255, 252, 246, " + sheenAlphas[sIdx] + ")";
        ctx.lineWidth = Math.max(2, wStart * 0.14);
        ctx.lineCap = "round";
        ctx.stroke();
      }

      // 4. Lisières tissées fines (bord lumineux haut / ombre douce bas)
      ctx.beginPath();
      ctx.moveTo(leftPts[0].x, leftPts[0].y);
      for (i = 1; i <= steps; i++) ctx.lineTo(leftPts[i].x, leftPts[i].y);
      ctx.strokeStyle = "rgba(255, 252, 246, 0.72)";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(rightPts[0].x, rightPts[0].y);
      for (i = 1; i <= steps; i++) ctx.lineTo(rightPts[i].x, rightPts[i].y);
      ctx.strokeStyle = "rgba(176, 152, 124, 0.44)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }

    function renderRibbonFrame() {
      if (!ribCtx || !ribCanvas) return;
      var W = ribCanvas.width;
      var H = ribCanvas.height;
      ribCtx.clearRect(0, 0, W, H);
      if (ribState.alpha <= 0.01) return;

      ribCtx.save();
      ribCtx.globalAlpha = ribState.alpha;

      var cx = W * 0.5;
      var cy = H * 0.495; // Exactement aligné sur le nœud de silk_wrap.jpg

      var pullR = ribState.pullR;
      var loopR = ribState.loopR;
      var kLoose = ribState.knotLoose;
      var loopL = ribState.loopL;
      var unrollL = ribState.unrollL;
      var slide = ribState.slideOut;

      // Décalage latéral des deux moitiés quand tout se dénoue et glisse hors de la carte
      var slideL = -slide * W * 0.68;
      var slideR = slide * W * 0.68;
      var droop = kLoose * 18 + slide * 36;
      var wave = Math.sin(slide * Math.PI * 1.5) * 14;

      // 1. BANDES LATÉRALES ENTOURANT LE FAIRE-PART (courbure douce vers l'extrémité, zéro angle vif)
      var bandGapL = kLoose * 16 + slide * 36;
      var bandGapR = kLoose * 16 + slide * 36;
      var joinLX = cx - 10 - bandGapL + slideL;
      var joinRX = cx + 10 + bandGapR + slideR;
      var joinY = cy + droop;

      drawSatinStrip(ribCtx,
        { x: -16 + slideL, y: cy + droop * 0.55 + wave },
        { x: W * 0.14 + slideL * 0.8, y: cy + droop * 0.7 - wave * 0.5 },
        { x: joinLX - 28, y: joinY - 6 + kLoose * 4 },
        { x: joinLX - 2, y: joinY + 10 },
        64, 52, { gradVertical: true, startDark: false, endDark: true, shadowY: 6 }
      );

      drawSatinStrip(ribCtx,
        { x: joinRX + 2, y: joinY + 10 },
        { x: joinRX + 28, y: joinY - 6 + kLoose * 4 },
        { x: W * 0.86 + slideR * 0.8, y: cy + droop * 0.7 + wave * 0.5 },
        { x: W + 16 + slideR, y: cy + droop * 0.55 - wave },
        52, 64, { gradVertical: true, startDark: true, endDark: false, shadowY: 6 }
      );

      // 2. EXTRÉMITÉ GAUCHE (tailL) — prolonge en courbe fluide la bande gauche
      var tailLExt = unrollL * 32;
      drawSatinStrip(ribCtx,
        { x: joinLX + 4, y: joinY - 4 },
        { x: joinLX - 42, y: joinY + 46 + unrollL * 14 },
        { x: joinLX - 145 - tailLExt * 0.4, y: joinY + 130 + unrollL * 22 },
        { x: joinLX - 245 - tailLExt, y: joinY + 215 + unrollL * 30 + slide * 32 },
        52, 78, { notchedTip: true, startDark: true, ripple: 0.4 + slide * 2 }
      );

      // 3. EXTRÉMITÉ DROITE (tailR) — tirée délicatement dès l'étape 1, prolonge en courbe fluide la bande droite
      var pullLen = pullR * 105;
      drawSatinStrip(ribCtx,
        { x: joinRX - 4, y: joinY - 4 },
        { x: joinRX + 42 + pullR * 10, y: joinY + 46 + pullR * 24 },
        { x: joinRX + 150 + pullLen * 0.45, y: joinY + 134 + pullLen * 0.52 },
        { x: joinRX + 250 + pullLen, y: joinY + 220 + pullLen * 0.78 + slide * 32 },
        52, 78, { notchedTip: true, startDark: true, ripple: 0.8 + pullR * 1.4 }
      );

      // 4. BOUCLE DROITE (loopR) — rétrécit progressivement en glissant à travers le nœud (étape 2)
      if (loopR > 0.03) {
        var rSpan = 228 * loopR;
        var rArch = 48 * (0.4 + 0.6 * loopR);
        var rTipY = cy + 4 + (1 - loopR) * 14 + droop * 0.5;
        // Pli arrière de la boucle droite
        drawSatinStrip(ribCtx,
          { x: cx + 12, y: cy - 4 + droop * 0.4 },
          { x: cx + rSpan * 0.45, y: cy - rArch },
          { x: cx + rSpan * 0.92, y: cy - rArch * 0.75 },
          { x: cx + rSpan, y: rTipY },
          36, 72 * (0.55 + 0.45 * loopR),
          { dark: "#c6b49a", mid: "#e3d6c2", light: "#efe6d7", startDark: true, endDark: true, shadowY: 5 }
        );
        // Pli avant lumineux de la boucle droite
        drawSatinStrip(ribCtx,
          { x: cx + rSpan, y: rTipY },
          { x: cx + rSpan * 0.88, y: rTipY + 22 * loopR },
          { x: cx + rSpan * 0.42, y: cy + 18 + droop * 0.4 },
          { x: cx + 10, y: cy + 6 + droop * 0.4 },
          72 * (0.55 + 0.45 * loopR), 34,
          { startDark: false, endDark: true, shadowY: 7 }
        );
      }

      // 5. BOUCLE GAUCHE (loopL) — s'aplatit et se déroule progressivement pour redevenir une bande de satin (étape 4)
      if (loopL > 0.02) {
        var lSpan = 228 * (0.35 + 0.65 * loopL) + unrollL * 35;
        var lArch = 48 * Math.pow(1 - unrollL, 1.35);
        var lStart = joinLX + 2;
        var lTipX = lStart - lSpan;
        var lTipY = cy + 4 + unrollL * 14 + droop * 0.5;
        // Pli arrière de la boucle gauche (se fond progressivement quand la boucle devient bande plate)
        if (lArch > 3) {
          drawSatinStrip(ribCtx,
            { x: lStart, y: cy - 4 + droop * 0.4 },
            { x: lStart - lSpan * 0.45, y: cy - lArch },
            { x: lStart - lSpan * 0.92, y: cy - lArch * 0.75 },
            { x: lTipX, y: lTipY },
            36, 70 * (0.65 + 0.35 * loopL),
            { dark: "#c6b49a", mid: "#e3d6c2", light: "#efe6d7", startDark: true, endDark: true, shadowY: 5 }
          );
        }
        // Bande avant qui se déplie en ruban souple
        drawSatinStrip(ribCtx,
          { x: lTipX, y: lTipY },
          { x: lStart - lSpan * 0.65, y: lTipY + 12 * (1 - unrollL) },
          { x: lStart - lSpan * 0.30, y: cy + 14 * (1 - unrollL) + droop * 0.65 },
          { x: lStart, y: joinY },
          64 * (0.72 + 0.28 * loopL), 48,
          { startDark: false, endDark: true, shadowY: 7 }
        );
      }

      // 6. CENTRE DU NŒUD (knot) — se desserre naturellement (s'élargit, s'aplatit, se relâche) à l'étape 3
      var knotAlpha = Math.max(0, 1 - kLoose * 1.12);
      if (knotAlpha > 0.02) {
        ribCtx.save();
        ribCtx.globalAlpha *= knotAlpha;
        var kw = 30 + kLoose * 22;
        var kh = 28 - kLoose * 10;
        var ky = cy + droop * 0.45;
        // Ombre sous le nœud
        ribCtx.beginPath();
        ribCtx.ellipse(cx + 2, ky + 7, kw * 0.95, kh * 0.92, 0, 0, Math.PI * 2);
        ribCtx.fillStyle = "rgba(98, 76, 56, 0.24)";
        ribCtx.fill();

        // Volume du nœud en satin plissé
        var kGrad = ribCtx.createLinearGradient(cx - kw, ky - kh, cx + kw, ky + kh);
        kGrad.addColorStop(0, "#d5c6af");
        kGrad.addColorStop(0.32, "#faf4e9");
        kGrad.addColorStop(0.55, "#eadfce");
        kGrad.addColorStop(0.78, "#f7f0e3");
        kGrad.addColorStop(1, "#c9b69c");
        ribCtx.beginPath();
        ribCtx.roundRect(cx - kw, ky - kh, kw * 2, kh * 2, 16);
        ribCtx.fillStyle = kGrad;
        ribCtx.fill();

        // Plis verticaux souples du nœud
        ribCtx.strokeStyle = "rgba(164, 140, 112, 0.42)";
        ribCtx.lineWidth = 1.6;
        ribCtx.beginPath();
        ribCtx.moveTo(cx - kw * 0.32, ky - kh * 0.85);
        ribCtx.quadraticCurveTo(cx - kw * 0.18, ky, cx - kw * 0.28, ky + kh * 0.85);
        ribCtx.moveTo(cx + kw * 0.28, ky - kh * 0.85);
        ribCtx.quadraticCurveTo(cx + kw * 0.14, ky, cx + kw * 0.26, ky + kh * 0.85);
        ribCtx.stroke();

        ribCtx.strokeStyle = "rgba(255, 253, 248, 0.72)";
        ribCtx.lineWidth = 1.4;
        ribCtx.beginPath();
        ribCtx.roundRect(cx - kw, ky - kh, kw * 2, kh * 2, 16);
        ribCtx.stroke();
        ribCtx.restore();
      }

      ribCtx.restore();
    }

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
      gsap.set(ribFull, { clearProps: "all" });
      if (ribCanvas) gsap.set(ribCanvas, { opacity: 0 });
      ribState.pullR = 0;
      ribState.loopR = 1;
      ribState.knotLoose = 0;
      ribState.loopL = 1;
      ribState.unrollL = 0;
      ribState.slideOut = 0;
      ribState.alpha = 1;
      renderRibbonFrame();
      gsap.set([silkLeft, silkRight, foldTL, foldTR, foldBL, foldBR], { clearProps: "all" });
      gsap.set(envInterior, { opacity: 0 });
      gsap.set(innerWrap, { scale: 0.98, opacity: 1 });
      gsap.set(diamondHole, { opacity: 0 });
      gsap.set(heroContent, { opacity: 0, y: 10 });
      if (hint) gsap.set(hint, { opacity: 0.92 });
    }

    // Position initiale propre pour GSAP sur le cachet et pré-rendu du ruban
    if (window.gsap) {
      gsap.set(sealBtn, { xPercent: -50, yPercent: -50, x: 0, y: 0 });
      gsap.set(innerWrap, { scale: 0.98 });
      if (ribCanvas) gsap.set(ribCanvas, { opacity: 0 });
    }
    renderRibbonFrame();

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
        onUpdate: renderRibbonFrame,
        onComplete: function () {
          isOpened = true;
          isOpening = false;
          rig.classList.add("is-done");
          document.body.classList.remove("is-locked");
        }
      });

      // 1. Pression délicate sur le cachet de cire E & S :
      //    il se détache proprement au centre sans partir vers le haut ni rester collé
      openTimeline
        .to(hint, { opacity: 0, duration: 0.28, ease: "sine.out" }, 0)
        .to(sealBtn, {
          scale: 0.94,
          duration: 0.16,
          ease: "sine.out"
        }, 0)
        .to(sealBtn, {
          scale: 1.07,
          opacity: 0,
          duration: 0.55,
          ease: "power2.out",
          onStart: function () { sealBtn.classList.add("is-lifting"); }
        }, 0.16)

        // 2. Ouverture naturelle et humaine des 4 rabats (rythme posé, légèrement asymétrique, un geste après l'autre)
        .to(envInterior, {
          opacity: 1,
          duration: 0.45,
          ease: "sine.out"
        }, 0.32)
        // D'abord le rabat supérieur se soulève doucement avec une légère inclinaison naturelle de la main
        .to(flapTop, {
          yPercent: -66,
          scaleY: 0.70,
          rotation: -1.4,
          opacity: 0,
          duration: 1.45,
          ease: "power2.inOut"
        }, 0.42)
        // Puis le rabat droit puis le rabat gauche s'ouvrent l'un après l'autre
        .to(flapRight, {
          xPercent: 80,
          scaleX: 0.76,
          rotation: 2.2,
          opacity: 0,
          duration: 1.38,
          ease: "power2.inOut"
        }, 0.88)
        .to(flapLeft, {
          xPercent: -80,
          scaleX: 0.76,
          rotation: -2.4,
          opacity: 0,
          duration: 1.38,
          ease: "power2.inOut"
        }, 1.06)
        // Enfin le rabat inférieur s'abaisse en douceur pour laisser admirer le nœud sur la soie
        .to(flapBottom, {
          yPercent: 68,
          scaleY: 0.74,
          rotation: 0.9,
          opacity: 0,
          duration: 1.32,
          ease: "power2.inOut"
        }, 1.22)
        .to(envInterior, {
          opacity: 0,
          duration: 0.75,
          ease: "power1.inOut"
        }, 1.55)
        .to(innerWrap, {
          scale: 1,
          duration: 1.2,
          ease: "power2.out"
        }, 1.15)

        // 3. Dénouement physique complet du ruban de satin (6 étapes continues à 60fps sur Canvas)
        // Transition fluide de la photo vers le ruban de satin déformable
        .to(ribCanvas, {
          opacity: 1,
          duration: 0.24,
          ease: "sine.inOut"
        }, 2.38)
        .to(ribFull, {
          opacity: 0,
          duration: 0.24,
          ease: "sine.inOut"
        }, 2.40)

        // Étape 1 : l'extrémité droite du ruban est délicatement tirée vers le bas
        .to(ribState, {
          pullR: 1,
          duration: 0.72,
          ease: "power1.inOut",
          onUpdate: renderRibbonFrame
        }, 2.58)

        // Étape 2 : la boucle droite rétrécit progressivement tandis que le ruban glisse à travers le nœud
        .to(ribState, {
          loopR: 0,
          duration: 0.78,
          ease: "power1.inOut",
          onUpdate: renderRibbonFrame
        }, 2.66)

        // Étape 3 : le centre du nœud se desserre naturellement
        .to(ribState, {
          knotLoose: 1,
          duration: 0.65,
          ease: "sine.inOut",
          onUpdate: renderRibbonFrame
        }, 3.28)

        // Étape 4 : la boucle gauche se déplie progressivement en redevenant une bande de satin
        .to(ribState, {
          unrollL: 1,
          loopL: 0,
          duration: 0.72,
          ease: "sine.inOut",
          onUpdate: renderRibbonFrame
        }, 3.42)

        // Étape 5 : les deux extrémités et bandes glissent de chaque côté du faire-part
        .to(ribState, {
          slideOut: 1,
          duration: 0.88,
          ease: "power1.inOut",
          onUpdate: renderRibbonFrame
        }, 3.92)
        .to(ribState, {
          alpha: 0,
          duration: 0.26,
          ease: "sine.out",
          onUpdate: renderRibbonFrame
        }, 4.55)

        // Étape 6 : le papier et le voile d'organza se libèrent et s'ouvrent délicatement
        .to(foldTL, {
          xPercent: -95,
          rotateY: 16,
          scaleX: 0.86,
          opacity: 0,
          duration: 1.32,
          ease: "sine.inOut"
        }, 4.46)
        .to(foldTR, {
          xPercent: 95,
          rotateY: -16,
          scaleX: 0.86,
          opacity: 0,
          duration: 1.32,
          ease: "sine.inOut"
        }, 4.46)

        // Apparition délicate d'Emma & Steeve au cœur du médaillon ginkgo
        .to(heroContent, {
          opacity: 1,
          y: 0,
          duration: 0.95,
          ease: "power2.out"
        }, 4.68);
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

    // Brosse de grattage équilibrée (juste milieu : 3 à 4 passages fluides suffisent
    // sans s'effacer au premier effleurement ni devenir fastidieux)
    function scratchAt(pt) {
      if (isCleared) return;
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 60;
      ctx.beginPath();
      if (lastPt) {
        ctx.moveTo(lastPt.x, lastPt.y);
        ctx.lineTo(pt.x, pt.y);
      } else {
        ctx.arc(pt.x, pt.y, 30, 0, Math.PI * 2);
      }
      ctx.stroke();
      ctx.restore();

      lastPt = pt;
      strokeCount++;
      if (strokeCount === 4 && hint) {
        hint.classList.add("is-hidden");
      }
      // Vérification régulière après quelques mouvements de grattage
      if (strokeCount > 14 && strokeCount % 8 === 0) {
        checkCleared();
      }
    }

    function checkCleared() {
      if (isCleared) return;
      var rx = W * 0.34;
      var ry = H * 0.34;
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
      // Juste milieu : dès que 50% du cœur de l'ovale est gratté, le voile restant se dissipe en douceur
      if (total > 0 && clear / total > 0.50) {
        isCleared = true;
        canvas.classList.add("is-cleared");
        if (hint) hint.classList.add("is-hidden");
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
      if (isDrawing && !isCleared && strokeCount > 10) {
        checkCleared();
      }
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
      if (openTimeline) openTimeline.pause(parseFloat(sp.get("step")), false);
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
