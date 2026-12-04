(function () {
  "use strict";

  const config = window.WEDDING_CONFIG;
  if (!config) return;

  // --------------------------------------------------------------------------
  // DOM Helpers
  // --------------------------------------------------------------------------
  const $ = (id) => document.getElementById(id);

  function setText(id, value) {
    const el = $(id);
    if (el && typeof value === "string") {
      el.textContent = value;
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const toast = $("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2800);
  }

  // --------------------------------------------------------------------------
  // Calendar Helpers (Google Calendar + .ics Download)
  // --------------------------------------------------------------------------
  function toCalendarUtcStamp(isoString) {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return "";
    return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  }

  function getVenueFullString() {
    const v = config.venue;
    return [v.name, v.addressLine1, v.addressLine2].filter(Boolean).join(", ");
  }

  function buildGoogleCalendarUrl({ title, isoStart, isoEnd, description }) {
    const start = toCalendarUtcStamp(isoStart);
    const end = toCalendarUtcStamp(isoEnd || isoStart);
    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: title,
      dates: `${start}/${end}`,
      details: description || "",
      location: getVenueFullString()
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  // --------------------------------------------------------------------------
  // Render Invitation From Config
  // --------------------------------------------------------------------------
  function renderList(id, items) {
    const el = $(id);
    if (!el || !Array.isArray(items)) return;
    el.replaceChildren();
    items.forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      el.appendChild(li);
    });
  }

  function renderInvitation() {
    document.title = `शुभविवाह निमंत्रण — ${config.groom.firstName} व ${config.bride.firstName}`;

    // Curtain
    setText("curtainInvocation", config.sacredInvocation);
    setText("curtainGroom", config.groom.fullName);
    setText("curtainBride", config.bride.fullName);
    setText(
      "curtainDate",
      `${config.mainEvent.dateDisplay} • ${config.mainEvent.timeDisplay}${
        config.mainEvent.timeSubDisplay ? ` (${config.mainEvent.timeSubDisplay})` : ""
      }`
    );

    // Hero
    renderList("invocationsList", config.invocations);
    setText("heroGroomFamily", config.groom.familyName);
    setText("heroBrideFamily", config.bride.familyName);
    setText("invitationHeading", config.invitationHeading);
    setText("headerSubtitle", config.headerSubtitle);
    setText("heroGroomName", config.groom.fullName);
    setText("heroBrideName", config.bride.fullName);

    const verseBox = $("verseBox");
    if (verseBox) {
      verseBox.replaceChildren();
      (config.verseLines || []).forEach((line) => {
        const p = document.createElement("p");
        p.textContent = line;
        verseBox.appendChild(p);
      });
    }

    const heroImg = $("heroPhotoImg");
    if (heroImg && config.media.heroPhoto) {
      heroImg.src = config.media.heroPhoto;
      heroImg.alt = `${config.groom.fullName} & ${config.bride.fullName}`;
    }
    setText("heroCaption", config.media.heroCaption);

    // Main Time & Calendar
    setText("mainEventLabel", config.mainEvent.label);
    setText("mainEventDate", config.mainEvent.dateDisplay);
    setText("mainEventTime", config.mainEvent.timeDisplay);
    setText("mainEventTimeSub", config.mainEvent.timeSubDisplay || "");
    setText("mainEventTz", config.mainEvent.timezoneLabel || "");

    const mainCalPayload = {
      title: config.mainEvent.calendarTitle,
      isoStart: config.mainEvent.isoDateTime,
      isoEnd: config.mainEvent.endIsoDateTime,
      description: config.mainEvent.calendarDescription
    };

    const mainGoogleBtn = $("mainGoogleCalBtn");
    if (mainGoogleBtn) {
      mainGoogleBtn.href = buildGoogleCalendarUrl(mainCalPayload);
    }

    // Families
    setText("groomFullNameCard", config.groom.fullName);
    setText("groomParentsCard", config.groom.parentsLine);
    setText("groomFamilyNameCard", config.groom.familyName);
    setText("brideFullNameCard", config.bride.fullName);
    setText("brideParentsCard", config.bride.parentsLine);
    setText("brideFamilyNameCard", config.bride.familyName);

    // Extended Family, Relatives, Nimantrak, Vyavasthapak, Balgopal
    if (config.extendedFamily) {
      renderList("snehaankitList", config.extendedFamily.snehaankit);
      setText("snehaankitNote", config.extendedFamily.snehaankitNote);
      renderList("relativesList", config.extendedFamily.relatives);
      setText("samastParivarText", config.extendedFamily.samastParivar);
      setText("nimantrakText", config.extendedFamily.nimantrak);
      renderList("vyavasthapakList", config.extendedFamily.vyavasthapak);
      setText("balgopalTitle", config.extendedFamily.balgopalTitle);
      setText("balgopalText", config.extendedFamily.balgopal);
    }

    // Ceremonies
    renderCeremonies();

    // Welcome & Reception Times
    const hosp = config.hospitality;
    setText("hospitalitySectionTitle", hosp.sectionTitle);
    setText("welcomeTag", hosp.welcome.tag || "स्वागत वेळ");
    setText("welcomeTitle", hosp.welcome.title);
    setText("welcomeDate", hosp.welcome.eventDate);
    setText("welcomeTime", hosp.welcome.eventTime);
    setText("welcomeDetail", hosp.welcome.detail);

    setText("receptionTag", hosp.reception.tag || "शुभाशीर्वाद व स्नेहभोजन");
    setText("receptionTitle", hosp.reception.title);
    setText("receptionDate", hosp.reception.eventDate);
    setText("receptionTime", hosp.reception.eventTime);
    setText("receptionDetail", hosp.reception.detail);

    const recGoogleBtn = $("receptionGoogleCalBtn");
    if (recGoogleBtn) {
      recGoogleBtn.href = buildGoogleCalendarUrl({
        title: `${config.groom.firstName} आणि ${config.bride.firstName} — ${hosp.reception.title}`,
        isoStart: hosp.reception.isoStart,
        isoEnd: hosp.reception.isoEnd,
        description: hosp.reception.detail
      });
    }

    // Venue & Google Map Location
    setText("venueName", config.venue.name);
    const addrEl = $("venueAddress");
    if (addrEl) {
      addrEl.replaceChildren();
      addrEl.appendChild(document.createTextNode(config.venue.addressLine1 || ""));
      addrEl.appendChild(document.createElement("br"));
      addrEl.appendChild(document.createTextNode(config.venue.addressLine2 || ""));
    }
    setText("venueLandmark", config.venue.landmark);

    const gMapLink = $("googleMapsLink");
    if (gMapLink) gMapLink.href = config.venue.googleMapsUrl;

    const gMapFallbackLink = $("googleMapsFallbackLink");
    if (gMapFallbackLink) gMapFallbackLink.href = config.venue.googleMapsUrl;

    const otherLocBox = $("otherLocationsBox");
    if (otherLocBox) {
      otherLocBox.replaceChildren();
      (config.venue.otherLocations || []).forEach((loc) => {
        const row = document.createElement("div");
        row.className = "other-loc-item";
        const strong = document.createElement("strong");
        strong.textContent = `${loc.label}: `;
        row.appendChild(strong);
        row.appendChild(document.createTextNode(loc.address));
        if (loc.mapUrl) {
          const a = document.createElement("a");
          a.href = loc.mapUrl;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.textContent = "Google Map →";
          row.appendChild(a);
        }
        otherLocBox.appendChild(row);
      });
    }

    const mapIframe = $("googleMapsEmbed");
    const mapFallback = $("mapFallbackOverlay");
    if (mapIframe) {
      if (config.venue.googleMapsEmbedUrl) {
        mapIframe.src = config.venue.googleMapsEmbedUrl;
        if (mapFallback) mapFallback.hidden = true;
      } else if (mapFallback) {
        mapFallback.hidden = false;
      }
    }

    // Thank You Note & Message
    setText("thankYouTitle", config.thankYou.noteTitle);
    setText("thankYouMessage", config.thankYou.message);
    setText("thankYouSignature", config.thankYou.signature);
    setText("footerMonogram", `${config.monogram} • ${config.groom.familyName} आणि ${config.bride.familyName}`);
  }

  let ceremonySlideTimers = [];

  function renderCeremonies() {
    const grid = $("ceremoniesGrid");
    if (!grid) return;
    ceremonySlideTimers.forEach((id) => clearInterval(id));
    ceremonySlideTimers = [];
    grid.replaceChildren();

    config.ceremonies.forEach((item, idx) => {
      const card = document.createElement("article");
      card.className = `ceremony-card reveal is-revealed${item.featured ? " is-featured" : ""}`;

      const badge = document.createElement("span");
      badge.className = "ceremony-badge";
      badge.textContent = item.badge || `सोहळा 0${idx + 1}`;

      const title = document.createElement("h3");
      title.className = "ceremony-name";
      title.textContent = item.name;

      const subtitle = document.createElement("p");
      subtitle.className = "ceremony-subtitle";
      subtitle.textContent = item.subtitle;

      const dtBox = document.createElement("div");
      dtBox.className = "ceremony-datetime-box";

      const dateP = document.createElement("p");
      dateP.className = "ceremony-date";
      dateP.textContent = item.eventDate;

      const timeP = document.createElement("p");
      timeP.className = "ceremony-time";
      timeP.textContent = item.eventTime;

      dtBox.append(dateP, timeP);

      const desc = document.createElement("p");
      desc.className = "ceremony-desc";
      desc.textContent = item.description;

      const venueBox = document.createElement("p");
      venueBox.className = "ceremony-venue";
      if (item.venueLine) {
        venueBox.textContent = `स्थळ: ${item.venueLine}`;
      }

      const attire = document.createElement("p");
      attire.className = "ceremony-attire";
      attire.textContent = item.attire ? `वेशभूषा: ${item.attire}` : "";

      const calActions = document.createElement("div");
      calActions.className = "ceremony-cal-actions";

      const calPayload = {
        title: `${config.groom.firstName} आणि ${config.bride.firstName} — ${item.name}`,
        isoStart: item.isoStart,
        isoEnd: item.isoEnd,
        description: `${item.description} स्थळ: ${item.venueLine || getVenueFullString()}`
      };

      const gLink = document.createElement("a");
      gLink.className = "btn-text-gold";
      gLink.href = buildGoogleCalendarUrl(calPayload);
      gLink.target = "_blank";
      gLink.rel = "noopener noreferrer";
      gLink.textContent = "Google Calendar";

      calActions.append(gLink);

      if (item.mapUrl) {
        const mapBtn = document.createElement("a");
        mapBtn.className = "btn-text-gold";
        mapBtn.href = item.mapUrl;
        mapBtn.target = "_blank";
        mapBtn.rel = "noopener noreferrer";
        mapBtn.textContent = "Map";
        calActions.appendChild(mapBtn);
      }

      card.append(badge);

      const slides = Array.isArray(item.photos) && item.photos.length > 1 ? item.photos : null;
      if (slides) {
        const slider = document.createElement("div");
        slider.className = "ceremony-photo-wrap ceremony-slider";

        let activeSlide = 0;
        const slideEls = [];
        const dotEls = [];

        slides.forEach((src, sIdx) => {
          const img = document.createElement("img");
          img.src = src;
          img.alt = `${item.name} ${sIdx + 1}`;
          img.className = `ceremony-slide${sIdx === 0 ? " is-active" : ""}`;
          img.loading = "eager";
          slider.appendChild(img);
          slideEls.push(img);
        });

        const dotsWrap = document.createElement("div");
        dotsWrap.className = "ceremony-slide-dots";

        function goToSlide(nextIdx) {
          activeSlide = (nextIdx + slides.length) % slides.length;
          slideEls.forEach((el, i) => el.classList.toggle("is-active", i === activeSlide));
          dotEls.forEach((d, i) => d.classList.toggle("is-active", i === activeSlide));
        }

        const slideInterval = Number(item.slideIntervalMs) > 0 ? Number(item.slideIntervalMs) : 3200;
        let autoTimer = setInterval(() => goToSlide(activeSlide + 1), slideInterval);
        ceremonySlideTimers.push(autoTimer);

        function restartTimer() {
          clearInterval(autoTimer);
          autoTimer = setInterval(() => goToSlide(activeSlide + 1), slideInterval);
          ceremonySlideTimers.push(autoTimer);
        }

        slides.forEach((_, sIdx) => {
          const dot = document.createElement("button");
          dot.type = "button";
          dot.className = `ceremony-slide-dot${sIdx === 0 ? " is-active" : ""}`;
          dot.setAttribute("aria-label", `Slide ${sIdx + 1}`);
          dot.addEventListener("click", () => {
            goToSlide(sIdx);
            restartTimer();
          });
          dotsWrap.appendChild(dot);
          dotEls.push(dot);
        });

        const prevBtn = document.createElement("button");
        prevBtn.type = "button";
        prevBtn.className = "ceremony-slide-btn ceremony-slide-prev";
        prevBtn.setAttribute("aria-label", "Previous photo");
        prevBtn.innerHTML = "&#8249;";
        prevBtn.addEventListener("click", () => {
          goToSlide(activeSlide - 1);
          restartTimer();
        });

        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "ceremony-slide-btn ceremony-slide-next";
        nextBtn.setAttribute("aria-label", "Next photo");
        nextBtn.innerHTML = "&#8250;";
        nextBtn.addEventListener("click", () => {
          goToSlide(activeSlide + 1);
          restartTimer();
        });

        let touchStartX = 0;
        slider.addEventListener(
          "touchstart",
          (e) => {
            if (e.changedTouches && e.changedTouches[0]) {
              touchStartX = e.changedTouches[0].clientX;
            }
          },
          { passive: true }
        );
        slider.addEventListener(
          "touchend",
          (e) => {
            if (!e.changedTouches || !e.changedTouches[0]) return;
            const dx = e.changedTouches[0].clientX - touchStartX;
            if (Math.abs(dx) > 35) {
              goToSlide(activeSlide + (dx < 0 ? 1 : -1));
              restartTimer();
            }
          },
          { passive: true }
        );

        if (!item.hideControls) {
          slider.append(prevBtn, nextBtn, dotsWrap);
        }
        card.append(slider);
      } else if (item.photo) {
        const photoWrap = document.createElement("div");
        photoWrap.className = "ceremony-photo-wrap";
        const photoImg = document.createElement("img");
        photoImg.src = item.photo;
        photoImg.alt = item.name;
        photoImg.loading = "lazy";
        photoWrap.appendChild(photoImg);
        card.append(photoWrap);
      }

      card.append(title, subtitle, dtBox, desc);
      if (item.venueLine) card.appendChild(venueBox);
      card.append(attire, calActions);
      grid.appendChild(card);
    });
  }

  // --------------------------------------------------------------------------
  // Gallery & Lightbox (with Mobile Touch Swipe)
  // --------------------------------------------------------------------------
  let currentLightboxIndex = 0;
  let currentLightboxPhotos = [];

  function renderGalleryGrid(gridId, photos) {
    const grid = $(gridId);
    if (!grid) return;
    grid.replaceChildren();

    const list = Array.isArray(photos) ? photos : [];
    list.forEach((photo, index) => {
      const fig = document.createElement("figure");
      fig.className = `gallery-item reveal is-revealed${photo.isPortraitCutout ? " is-portrait-cutout" : ""}`;
      fig.tabIndex = 0;
      fig.setAttribute("role", "button");
      fig.setAttribute("aria-label", `View photo: ${photo.caption || index + 1}`);

      const wrap = document.createElement("div");
      wrap.className = "gallery-thumb-wrap";

      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.caption || "Wedding Moment";
      img.loading = "lazy";

      const cap = document.createElement("figcaption");
      cap.className = "gallery-caption";
      cap.textContent = photo.caption || "";

      wrap.appendChild(img);
      fig.append(wrap, cap);

      fig.addEventListener("click", () => openLightbox(index, list));
      fig.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(index, list);
        }
      });

      grid.appendChild(fig);
    });
  }

  function openLightbox(index, photos) {
    if (Array.isArray(photos)) {
      currentLightboxPhotos = photos;
    } else if (!currentLightboxPhotos.length) {
      currentLightboxPhotos = config.media.galleryPhotos || [];
    }
    const list = currentLightboxPhotos;
    if (!list.length) return;
    currentLightboxIndex = (index + list.length) % list.length;
    const item = list[currentLightboxIndex];

    const lb = $("lightbox");
    const img = $("lightboxImg");
    const cap = $("lightboxCaption");
    if (img) {
      img.src = item.src;
      img.alt = item.caption || "Wedding Photo";
    }
    if (cap) cap.textContent = item.caption || "";
    if (lb) lb.hidden = false;
  }

  function closeLightbox() {
    const lb = $("lightbox");
    if (lb) lb.hidden = true;
  }

  function initLightbox() {
    const closeBtn = $("lightboxClose");
    const prevBtn = $("lightboxPrev");
    const nextBtn = $("lightboxNext");
    const lb = $("lightbox");

    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    if (prevBtn) prevBtn.addEventListener("click", () => openLightbox(currentLightboxIndex - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => openLightbox(currentLightboxIndex + 1));

    if (lb) {
      lb.addEventListener("click", (e) => {
        if (e.target === lb) closeLightbox();
      });

      let touchStartX = 0;
      lb.addEventListener(
        "touchstart",
        (e) => {
          if (e.changedTouches && e.changedTouches[0]) {
            touchStartX = e.changedTouches[0].clientX;
          }
        },
        { passive: true }
      );
      lb.addEventListener(
        "touchend",
        (e) => {
          if (!e.changedTouches || !e.changedTouches[0]) return;
          const dx = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(dx) > 45) {
            openLightbox(currentLightboxIndex + (dx < 0 ? 1 : -1));
          }
        },
        { passive: true }
      );
    }

    document.addEventListener("keydown", (e) => {
      if (!lb || lb.hidden) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") openLightbox(currentLightboxIndex - 1);
      if (e.key === "ArrowRight") openLightbox(currentLightboxIndex + 1);
    });
  }

  // --------------------------------------------------------------------------
  // Live Countdown Timer
  // --------------------------------------------------------------------------
  function updateCountdown() {
    const targetMs = new Date(config.mainEvent.isoDateTime).getTime();
    const daysEl = $("cdDays");
    const hoursEl = $("cdHours");
    const minsEl = $("cdMins");
    const secsEl = $("cdSecs");
    const statusEl = $("countdownStatusMsg");

    if (Number.isNaN(targetMs)) return;

    const diff = targetMs - Date.now();
    if (diff <= 0) {
      if (daysEl) daysEl.textContent = "00";
      if (hoursEl) hoursEl.textContent = "00";
      if (minsEl) minsEl.textContent = "00";
      if (secsEl) secsEl.textContent = "00";
      if (statusEl) {
        statusEl.hidden = false;
        statusEl.textContent = "The auspicious celebration has arrived!";
      }
      return;
    }

    if (statusEl) statusEl.hidden = true;

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    if (daysEl) daysEl.textContent = String(days).padStart(2, "0");
    if (hoursEl) hoursEl.textContent = String(hours).padStart(2, "0");
    if (minsEl) minsEl.textContent = String(mins).padStart(2, "0");
    if (secsEl) {
      secsEl.textContent = String(secs).padStart(2, "0");
      if (secsEl.parentElement) secsEl.parentElement.classList.add("is-ticking");
    }
  }

  // --------------------------------------------------------------------------
  // Dual-Engine Background Music Controller
  // 1) Plays `config.media.musicUrl` (e.g. music.mp3) if present
  // 2) Seamlessly falls back to a warm Web Audio romantic instrumental loop
  // --------------------------------------------------------------------------
  const MusicPlayer = {
    isPlaying: false,
    mode: "none", // "audio" | "synth"
    audioEl: null,
    preAudioEl: null,
    preAudioAvailable: null,
    preUnlocked: false,
    mainFactor: 1,
    preFactor: 0,
    mainCurVol: 0,
    preCurVol: 0,
    volRaf: 0,
    volLastT: 0,
    audioChecked: false,
    audioAvailable: null,
    ctx: null,
    synthTimer: null,
    padNodes: [],
    noteIndex: 0,

    // Warm Bhopali/Yaman-inspired romantic frequencies (C4, D4, E4, G4, A4, C5, D5, E5)
    melody: [
      261.63, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63,
      293.66, 329.63, 392.0, 523.25, 587.33, 523.25, 440.0, 392.0
    ],

    init() {
      this.audioEl = $("bgAudio");
      if (this.audioEl && config.media.musicUrl) {
        if (this.audioEl.getAttribute("src") !== config.media.musicUrl) {
          this.audioEl.src = config.media.musicUrl;
        }
        this.audioEl.volume = 0.75;
        this.audioEl.preload = "auto";

        const skipSilentIntro = () => {
          try {
            if (this.audioEl.readyState >= 1 && this.audioEl.currentTime < 2.6) {
              this.audioEl.currentTime = 2.6;
            }
          } catch (_) {}
        };

        this.audioEl.addEventListener("loadedmetadata", skipSilentIntro);
        this.audioEl.addEventListener("canplaythrough", () => {
          this.audioAvailable = true;
          this.audioChecked = true;
        });
        this.audioEl.addEventListener("error", () => {
          this.audioAvailable = false;
          this.audioChecked = true;
        });
      }

      this.preAudioEl = $("preweddingAudio");
      if (this.preAudioEl && config.media.preWeddingMusicUrl) {
        if (this.preAudioEl.getAttribute("src") !== config.media.preWeddingMusicUrl) {
          this.preAudioEl.src = config.media.preWeddingMusicUrl;
        }
        this.preAudioEl.volume = 0;
        this.preAudioEl.preload = "auto";
        this.preAudioEl.addEventListener("canplaythrough", () => {
          this.preAudioAvailable = true;
        });
        this.preAudioEl.addEventListener("error", () => {
          this.preAudioAvailable = false;
        });
      }

      const toggleBtn = $("musicToggleBtn");
      if (toggleBtn) {
        toggleBtn.addEventListener("click", () => this.toggle());
      }
    },

    updateUI() {
      const btn = $("musicToggleBtn");
      const text = $("musicStatusText");
      if (!btn || !text) return;

      const playingPre = this.isPlaying && this.preFactor > 0.05 && this.preAudioAvailable !== false;
      const playingMain = this.isPlaying && !playingPre && this.mainFactor > 0.05;
      btn.classList.toggle("is-playing", playingPre || playingMain);

      if (!this.isPlaying) {
        text.textContent = "Play Music";
      } else if (playingPre) {
        text.textContent = config.media.preWeddingMusicTitle || "अल्फाज (Alfaaz)";
      } else if (this.mainFactor <= 0.05) {
        text.textContent = "Music • Quiet";
      } else {
        text.textContent = config.media.musicTitle || "Music Playing";
      }
    },

    setMainFactor(factor) {
      const next = Math.max(0, Math.min(1, factor));
      if (Math.abs(next - this.mainFactor) < 0.002) return;
      this.mainFactor = next;
      this.updateUI();
      this.scheduleVolumeSync();
    },

    setPreFactor(factor) {
      const next = Math.max(0, Math.min(1, factor));
      if (Math.abs(next - this.preFactor) < 0.002) return;
      this.preFactor = next;
      this.updateUI();
      this.scheduleVolumeSync();
    },

    scheduleVolumeSync() {
      if (!this.volRaf) {
        this.volLastT = 0;
        this.volRaf = requestAnimationFrame((ts) => this.syncVolumesTick(ts));
      }
    },

    syncVolumesTick(ts) {
      this.volRaf = 0;
      const dt = Math.min(0.05, (ts - (this.volLastT || ts)) / 1000);
      this.volLastT = ts;
      const locked = document.body.classList.contains("curtain-locked");

      const targetMain = this.isPlaying && !locked ? 0.75 * this.mainFactor : 0;
      const targetPre = this.isPlaying && !locked ? 0.78 * this.preFactor : 0;
      const rate = Math.min(1, dt * 6.5);

      this.mainCurVol += (targetMain - this.mainCurVol) * rate;
      this.preCurVol += (targetPre - this.preCurVol) * rate;

      if (Math.abs(targetMain - this.mainCurVol) < 0.004) this.mainCurVol = targetMain;
      if (Math.abs(targetPre - this.preCurVol) < 0.004) this.preCurVol = targetPre;

      // Main song (music.mp3)
      if (this.mode === "audio" && this.audioEl && this.audioAvailable !== false) {
        if (targetMain > 0.02) {
          if (this.audioEl.paused && this.isPlaying && !locked) {
            this.audioEl.play().catch(() => {});
          }
          try {
            this.audioEl.volume = Math.max(0, Math.min(1, this.mainCurVol));
          } catch (_) {}
        } else {
          try {
            this.audioEl.volume = Math.max(0, Math.min(1, this.mainCurVol));
          } catch (_) {}
          if (this.mainCurVol <= 0.01 && !this.audioEl.paused) {
            this.audioEl.pause();
            this.mainCurVol = 0;
          }
        }
      } else if (this.mode === "synth" && this.masterGain && this.ctx) {
        try {
          this.masterGain.gain.setTargetAtTime(
            Math.max(0.001, 0.16 * (this.mainCurVol / 0.75)),
            this.ctx.currentTime,
            0.08
          );
        } catch (_) {}
      }

      // Second song (prewedding-music.mp3)
      if (this.preAudioEl && config.media.preWeddingMusicUrl && this.preAudioAvailable !== false) {
        if (targetPre > 0.02) {
          if (this.preAudioEl.paused && this.isPlaying && !locked) {
            this.preAudioEl.muted = false;
            this.preAudioEl.play().catch(() => {});
          }
          try {
            this.preAudioEl.volume = Math.max(0, Math.min(1, this.preCurVol));
          } catch (_) {}
        } else {
          try {
            this.preAudioEl.volume = Math.max(0, Math.min(1, this.preCurVol));
          } catch (_) {}
          if (this.preCurVol <= 0.01 && !this.preAudioEl.paused) {
            this.preAudioEl.pause();
            this.preCurVol = 0;
          }
        }
      }

      if (
        Math.abs(targetMain - this.mainCurVol) > 0.004 ||
        Math.abs(targetPre - this.preCurVol) > 0.004
      ) {
        this.volRaf = requestAnimationFrame((nextTs) => this.syncVolumesTick(nextTs));
      } else {
        this.volLastT = 0;
      }
    },

    unlockPreAudio() {
      if (this.preUnlocked || !this.preAudioEl || !config.media.preWeddingMusicUrl) return;
      try {
        this.preAudioEl.muted = true;
        this.preAudioEl.volume = 0;
        const p = this.preAudioEl.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            if (this.preFactor <= 0.02) {
              this.preAudioEl.pause();
              this.preAudioEl.currentTime = 0;
            }
            this.preAudioEl.muted = false;
            this.preUnlocked = true;
          }).catch(() => {
            this.preAudioEl.muted = false;
          });
        } else {
          this.preAudioEl.muted = false;
          this.preUnlocked = true;
        }
      } catch (_) {}
    },

    start() {
      if (this.isPlaying) return;

      this.unlockPreAudio();

      if (this.preFactor > 0.05 && this.preAudioEl && config.media.preWeddingMusicUrl && this.preAudioAvailable !== false) {
        try {
          this.preAudioEl.muted = false;
          this.preCurVol = 0.78 * this.preFactor;
          this.preAudioEl.volume = this.preCurVol;
          const pp = this.preAudioEl.play();
          this.mode = "audio";
          this.isPlaying = true;
          this.updateUI();
          if (pp && typeof pp.catch === "function") pp.catch(() => {});
          return;
        } catch (_) {}
      }

      // Call play() synchronously inside the tap gesture for instant mobile playback
      if (this.audioEl && config.media.musicUrl && this.audioAvailable !== false) {
        try {
          this.mainCurVol = 0.75 * this.mainFactor;
          this.audioEl.volume = this.mainCurVol;
          if (this.audioEl.readyState >= 1 && this.audioEl.currentTime < 2.6) {
            this.audioEl.currentTime = 2.6;
          }
        } catch (_) {}

        const playPromise = this.audioEl.play();
        this.mode = "audio";
        this.isPlaying = true;
        if (this.mainFactor <= 0.02) {
          this.audioEl.pause();
        }
        this.updateUI();

        if (playPromise && typeof playPromise.then === "function") {
          playPromise
            .then(() => {
              try {
                if (this.audioEl.currentTime < 2.6) {
                  this.audioEl.currentTime = 2.6;
                }
              } catch (_) {}
            })
            .catch(() => {
              this.isPlaying = false;
              this.startSynth();
            });
        }
        return;
      }

      this.startSynth();
    },

    startSynth() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }

      const master = this.ctx.createGain();
      master.gain.setValueAtTime(0.001, this.ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.16, this.ctx.currentTime + 1.4);
      master.connect(this.ctx.destination);
      this.masterGain = master;

      // Soft warm harmonic drone (C3 + G3)
      [130.81, 196.0].forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        g.gain.value = 0.14;
        osc.connect(g);
        g.connect(master);
        osc.start();
        this.padNodes.push({ osc, g });
      });

      const playPluck = () => {
        if (!this.isPlaying || !this.ctx) return;
        const now = this.ctx.currentTime;
        const freq = this.melody[this.noteIndex % this.melody.length];
        this.noteIndex += 1;

        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1600, now);
        filter.frequency.exponentialRampToValueAtTime(420, now + 1.8);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.24, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(master);

        osc.start(now);
        osc.stop(now + 2.3);
      };

      this.mode = "synth";
      this.isPlaying = true;
      this.updateUI();
      playPluck();
      this.synthTimer = setInterval(playPluck, 950);
    },

    stop() {
      if (!this.isPlaying) return;

      if (this.audioEl) {
        this.audioEl.pause();
      }
      if (this.preAudioEl) {
        this.preAudioEl.pause();
      }

      if (this.synthTimer) {
        clearInterval(this.synthTimer);
        this.synthTimer = null;
      }

      this.padNodes.forEach(({ osc }) => {
        try {
          osc.stop();
        } catch (_) {}
      });
      this.padNodes = [];

      this.isPlaying = false;
      this.updateUI();
    },

    toggle() {
      if (this.isPlaying) {
        this.stop();
      } else {
        this.start();
      }
    }
  };

  // --------------------------------------------------------------------------
  // Entrance Curtain, Scroll Reveal & Sticky Header
  // --------------------------------------------------------------------------
  function initCurtain() {
    const curtain = $("curtain");
    const openBtn = $("openInviteBtn");
    const silentBtn = $("openSilentBtn");

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);

    function openCurtain(withMusic) {
      document.documentElement.classList.remove("curtain-locked");
      document.body.classList.remove("curtain-locked");
      window.scrollTo(0, 0);

      if (withMusic) {
        MusicPlayer.setMainFactor(1);
        MusicPlayer.setPreFactor(0);
        MusicPlayer.start();
      } else {
        MusicPlayer.updateUI();
      }

      const progressBar = $("scrollProgressBar");
      if (progressBar) progressBar.style.width = "0%";

      if (curtain) curtain.classList.add("is-opened");
      if (typeof window.burstCelebrationPetals === "function") {
        window.burstCelebrationPetals();
      }
      if (typeof window.refreshPreWeddingReel === "function") {
        window.refreshPreWeddingReel();
      }
      if (withMusic) {
        MusicPlayer.scheduleVolumeSync();
      }
    }

    if (openBtn) openBtn.addEventListener("click", () => openCurtain(true));
    if (silentBtn) silentBtn.addEventListener("click", () => openCurtain(false));
  }

  function initScrollEffects() {
    const progressBar = $("scrollProgressBar");
    const venueEl = $("venue");

    function updateMainMusicByVenue() {
      if (!venueEl || document.body.classList.contains("curtain-locked")) return;
      const vh = window.innerHeight || 800;
      const vr = venueEl.getBoundingClientRect();
      const triggerY = vh * 0.65;
      const fadeSpan = Math.max(200, vh * 0.55);
      let factor = 1;
      if (vr.bottom < triggerY) {
        factor = Math.max(0, Math.min(1, 1 - (triggerY - vr.bottom) / fadeSpan));
      }
      MusicPlayer.setMainFactor(factor);
    }

    window.addEventListener(
      "scroll",
      () => {
        if (document.body.classList.contains("curtain-locked")) {
          if (window.scrollY !== 0) window.scrollTo(0, 0);
          if (progressBar) progressBar.style.width = "0%";
          return;
        }

        const scrollTop = Math.max(0, window.scrollY);
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        if (progressBar) progressBar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
        updateMainMusicByVenue();
      },
      { passive: true }
    );
    window.addEventListener("resize", updateMainMusicByVenue);

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    } else {
      document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-revealed"));
    }
  }

  // --------------------------------------------------------------------------
  // Ambient Golden Sparkles + Marigold/Rose Petals + Curtain Burst
  // --------------------------------------------------------------------------
  function initShimmer() {
    const canvas = $("shimmerCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;

    const sparkles = Array.from({ length: 22 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + Math.random() * 1.9,
      vy: 0.00022 + Math.random() * 0.0003,
      vx: (Math.random() - 0.5) * 0.00018,
      alpha: 0.22 + Math.random() * 0.35
    }));

    const petalPalette = [
      "rgba(232, 168, 56, 0.36)",  // Marigold gold
      "rgba(220, 114, 128, 0.32)", // Rose blush
      "rgba(198, 161, 91, 0.38)"   // Champagne gold
    ];

    const petals = Array.from({ length: 14 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 4 + Math.random() * 5,
      vy: 0.00045 + Math.random() * 0.00055,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.018 + Math.random() * 0.018,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.03,
      color: petalPalette[Math.floor(Math.random() * petalPalette.length)]
    }));

    const burstParticles = [];
    window.burstCelebrationPetals = () => {
      for (let i = 0; i < 42; i += 1) {
        const angle = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.2;
        const speed = 2.2 + Math.random() * 4.5;
        burstParticles.push({
          x: w / 2,
          y: h * 0.42,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.2,
          size: 4 + Math.random() * 5,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.14,
          life: 1,
          color: petalPalette[i % petalPalette.length].replace(/0\.\d+\)/, "0.85)")
        });
      }
    };

    function drawPetal(x, y, size, rot, color, alphaOverride) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      if (alphaOverride !== undefined) ctx.globalAlpha = alphaOverride;
      ctx.beginPath();
      ctx.ellipse(0, 0, size, size * 0.56, 0, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();
    }

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }

    function tick() {
      ctx.clearRect(0, 0, w, h);

      sparkles.forEach((p) => {
        p.y -= p.vy;
        p.x += p.vx;
        if (p.y < -0.05) p.y = 1.05;
        if (p.x < -0.05) p.x = 1.05;
        if (p.x > 1.05) p.x = -0.05;

        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(198, 161, 91, ${p.alpha})`;
        ctx.fill();
      });

      petals.forEach((pt) => {
        pt.y += pt.vy;
        pt.swayPhase += pt.swaySpeed;
        pt.x += Math.sin(pt.swayPhase) * 0.00045;
        pt.rot += pt.rotSpeed;
        if (pt.y > 1.06) {
          pt.y = -0.06;
          pt.x = Math.random();
        }
        drawPetal(pt.x * w, pt.y * h, pt.size, pt.rot, pt.color);
      });

      for (let i = burstParticles.length - 1; i >= 0; i -= 1) {
        const b = burstParticles[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.07;
        b.rot += b.rotSpeed;
        b.life -= 0.012;
        if (b.life <= 0) {
          burstParticles.splice(i, 1);
          continue;
        }
        drawPetal(b.x, b.y, b.size, b.rot, b.color, Math.max(0, b.life));
      }

      requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener("resize", resize);
    tick();
  }

  // --------------------------------------------------------------------------
  // Copy Address & Share Link
  // --------------------------------------------------------------------------
  function initActions() {
    const copyBtn = $("copyAddressBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const text = getVenueFullString();
        try {
          await navigator.clipboard.writeText(text);
          showToast("Venue address copied to clipboard");
        } catch (_) {
          showToast(text);
        }
      });
    }

    const shareBtn = $("shareInviteBtn");
    if (shareBtn) {
      shareBtn.addEventListener("click", async () => {
        const shareData = {
          title: `Wedding Invitation — ${config.groom.firstName} & ${config.bride.firstName}`,
          text: `You are cordially invited to the wedding of ${config.groom.fullName} & ${config.bride.fullName} on ${config.mainEvent.dateDisplay}.`,
          url: window.location.href.split("?")[0]
        };

        if (navigator.share) {
          try {
            await navigator.share(shareData);
            return;
          } catch (_) {}
        }

        try {
          await navigator.clipboard.writeText(shareData.url);
          showToast("Invitation link copied — ready to send to guests!");
        } catch (_) {
          showToast("Copy the link from your browser address bar to share.");
        }
      });
    }
  }

  // --------------------------------------------------------------------------
  // Host Customizer Mode (?customize=true)
  // --------------------------------------------------------------------------
  function initCustomizer() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("customize") !== "true") return;

    const panel = $("customizerPanel");
    const form = $("customizerForm");
    const closeBtn = $("closeCustomizerBtn");
    const downloadBtn = $("downloadConfigBtn");
    if (!panel || !form) return;

    panel.hidden = false;

    const haladi = config.ceremonies.find((c) => c.id === "haladi") || config.ceremonies[0];
    const wedding = config.ceremonies.find((c) => c.id === "wedding") || config.ceremonies[1];
    const satya = config.ceremonies.find((c) => c.id === "satyanarayan") || config.ceremonies[2];

    const fieldMap = {
      groomFullName: () => config.groom.fullName,
      groomFamilyName: () => config.groom.familyName,
      groomParents: () => config.groom.parentsLine,
      brideFullName: () => config.bride.fullName,
      brideFamilyName: () => config.bride.familyName,
      brideParents: () => config.bride.parentsLine,
      mainDateDisplay: () => config.mainEvent.dateDisplay,
      mainTimeDisplay: () => config.mainEvent.timeDisplay,
      mainIso: () => config.mainEvent.isoDateTime,
      haladiDate: () => haladi && haladi.eventDate,
      haladiTime: () => haladi && haladi.eventTime,
      weddingDate: () => wedding && wedding.eventDate,
      weddingTime: () => wedding && wedding.eventTime,
      satyaDate: () => satya && satya.eventDate,
      satyaTime: () => satya && satya.eventTime,
      welcomeTime: () => config.hospitality.welcome.eventTime,
      receptionDate: () => config.hospitality.reception.eventDate,
      receptionTime: () => config.hospitality.reception.eventTime,
      venueName: () => config.venue.name,
      addressLine1: () => config.venue.addressLine1,
      addressLine2: () => config.venue.addressLine2,
      googleMapsUrl: () => config.venue.googleMapsUrl,
      thankYouTitle: () => config.thankYou.noteTitle,
      thankYouMessage: () => config.thankYou.message
    };

    Object.entries(fieldMap).forEach(([name, getter]) => {
      if (form.elements[name]) {
        form.elements[name].value = getter() || "";
      }
    });

    form.addEventListener("input", () => {
      config.groom.fullName = form.elements.groomFullName.value;
      config.groom.familyName = form.elements.groomFamilyName.value;
      config.groom.parentsLine = form.elements.groomParents.value;

      config.bride.fullName = form.elements.brideFullName.value;
      config.bride.familyName = form.elements.brideFamilyName.value;
      config.bride.parentsLine = form.elements.brideParents.value;

      config.mainEvent.dateDisplay = form.elements.mainDateDisplay.value;
      config.mainEvent.timeDisplay = form.elements.mainTimeDisplay.value;
      config.mainEvent.isoDateTime = form.elements.mainIso.value;

      if (haladi) {
        haladi.eventDate = form.elements.haladiDate.value;
        haladi.eventTime = form.elements.haladiTime.value;
      }
      if (wedding) {
        wedding.eventDate = form.elements.weddingDate.value;
        wedding.eventTime = form.elements.weddingTime.value;
      }
      if (satya) {
        satya.eventDate = form.elements.satyaDate.value;
        satya.eventTime = form.elements.satyaTime.value;
      }

      config.hospitality.welcome.eventTime = form.elements.welcomeTime.value;
      config.hospitality.reception.eventDate = form.elements.receptionDate.value;
      config.hospitality.reception.eventTime = form.elements.receptionTime.value;

      config.venue.name = form.elements.venueName.value;
      config.venue.addressLine1 = form.elements.addressLine1.value;
      config.venue.addressLine2 = form.elements.addressLine2.value;
      config.venue.googleMapsUrl = form.elements.googleMapsUrl.value;

      config.thankYou.noteTitle = form.elements.thankYouTitle.value;
      config.thankYou.message = form.elements.thankYouMessage.value;

      renderInvitation();
      updateCountdown();
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        panel.hidden = true;
      });
    }

    if (downloadBtn) {
      downloadBtn.addEventListener("click", () => {
        const content = `window.WEDDING_CONFIG = ${JSON.stringify(config, null, 2)};\n`;
        const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "config.js";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast("Updated config.js downloaded — replace the file in your folder!");
      });
    }
  }

  // --------------------------------------------------------------------------
  // Pre-Wedding Shoot Pinned Scroll-Driven Card Pile & Full-Screen Effect
  // --------------------------------------------------------------------------
  function initPreWeddingReel() {
    const stack = $("prewedding-gallery");
    const pin = $("preweddingPin");
    const reel = $("preweddingReel");
    const hint = $("preweddingHint");
    const ttl = $("preweddingTtl");
    const photos = config.media.preWeddingPhotos || [];
    if (!stack || !pin || !reel || photos.length < 2) return;

    const n = photos.length;
    stack.style.height = `${Math.round((n + 1.2) * 105)}vh`;

    const cards = [];
    let pos = 0;
    let idleT = null;
    let full = false;

    photos.forEach((p, i) => {
      const c = document.createElement("div");
      c.className = "prewedding-card";
      c.style.zIndex = String(i + 1);
      const img = new Image();
      img.src = p.src;
      img.alt = p.alt || `Pre-Wedding Photo ${i + 1}`;
      c.appendChild(img);
      reel.appendChild(c);
      cards.push(c);
    });

    function put(c, y, s, b) {
      c.style.transform = `translateY(${y}%) scale(${s})`;
      c.style.filter = `brightness(${b})`;
    }

    function render() {
      const base = Math.floor(pos);
      const f = pos - base;
      cards.forEach((c, i) => {
        if (i < base) put(c, 0, 0.92, 0.55);
        else if (i === base) put(c, 0, 1 - 0.08 * f, 1 - 0.45 * f);
        else if (i === base + 1) put(c, (1 - f) * 100, 1, 1);
        else put(c, 100, 1, 1);
      });
    }

    function apply(u) {
      const vw = window.innerWidth;
      const vh = pin.clientHeight || window.innerHeight;
      const t = Math.max(0, Math.min(n - 1, u - 1));

      let e = u < 1 ? u : (u > n ? 1 - (u - n) : 1);
      e = Math.max(0, Math.min(1, e));
      e = e * e * (3 - 2 * e);

      const w0 = Math.min(vw - 24, 372);
      const h0 = Math.min(vh * 0.62, w0 * 1.42);

      reel.style.width = `${w0 + (vw - w0) * e}px`;
      reel.style.height = `${h0 + (vh - h0) * e}px`;
      reel.style.marginTop = `${(1 - e) * Math.min(vh * 0.06, 44)}px`;
      reel.style.setProperty("--r", `${22 * (1 - e)}px`);
      reel.style.boxShadow = e > 0.98 ? "none" : "";
      reel.style.borderColor = e > 0.98 ? "transparent" : "";
      if (ttl) ttl.style.opacity = String(Math.max(0, 1 - e * 1.6));
      full = e > 0.98;

      let preFactor = 0;
      if (u > 0.04 && u < n + 0.96) {
        preFactor = e;
      }
      MusicPlayer.setPreFactor(preFactor);

      const i = Math.min(Math.floor(t), n - 2);
      const f = t - i;
      let g = Math.max(0, Math.min(1, (f - 0.3) / 0.4));
      g = g * g * (3 - 2 * g);
      pos = i + g;
      render();
    }

    const MAXSPEED = 1.1;
    const LEAD = 0.3;
    let uCur = 0;
    let uTar = 0;
    let raf = 0;
    let lastT = 0;
    let skip = true;
    let total = 1;

    function showHint() {
      const r = stack.getBoundingClientRect();
      const vh = pin.clientHeight || window.innerHeight;
      if (hint && r.top <= 0 && r.bottom >= vh && pos < n - 1 - 0.01 && full) {
        hint.classList.remove("hide");
      }
    }

    function tick(ts) {
      raf = 0;
      const dt = Math.min(0.05, (ts - (lastT || ts)) / 1000);
      lastT = ts;
      const d = uTar - uCur;
      let step = d * Math.min(1, dt * 7);
      const cap = MAXSPEED * dt;
      step = Math.max(-cap, Math.min(cap, step));
      uCur += step;
      apply(uCur);
      if (Math.abs(uTar - uCur) > 0.0005) {
        raf = requestAnimationFrame(tick);
      } else {
        lastT = 0;
        uCur = uTar;
        apply(uCur);
      }
    }

    function onScroll() {
      if (document.body.classList.contains("curtain-locked")) return;

      const vh = pin.clientHeight || window.innerHeight;
      total = Math.max(1, stack.offsetHeight - vh);
      const top = stack.getBoundingClientRect().top;
      let raw = (-top / total) * (n + 1);

      if (!skip) {
        const base = window.scrollY + top;
        if (raw > uCur + LEAD && uCur < n + 1 - 0.001) {
          raw = uCur + LEAD;
          window.scrollTo({ top: base + (raw / (n + 1)) * total, behavior: "instant" });
        } else if (raw < uCur - LEAD && uCur > 0.001) {
          raw = uCur - LEAD;
          window.scrollTo({ top: base + (raw / (n + 1)) * total, behavior: "instant" });
        }
      }

      uTar = Math.max(0, Math.min(n + 1, raw));
      if (skip) {
        uCur = uTar;
        apply(uCur);
      } else if (Math.abs(uTar - uCur) > 0.0005 && !raf) {
        raf = requestAnimationFrame(tick);
      }

      if (hint) hint.classList.add("hide");
      clearTimeout(idleT);
      idleT = setTimeout(showHint, 3000);
    }

    // Menu links jump straight to a section without the speed limit
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", () => {
        skip = true;
        setTimeout(() => {
          skip = false;
        }, 1600);
      });
    });

    setTimeout(() => {
      skip = false;
    }, 600);

    window.refreshPreWeddingReel = () => {
      skip = true;
      onScroll();
      setTimeout(() => {
        skip = false;
      }, 200);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    render();
    apply(0);
    onScroll();
  }

  // --------------------------------------------------------------------------
  // Bootstrap
  // --------------------------------------------------------------------------
  renderInvitation();
  updateCountdown();
  setInterval(updateCountdown, 1000);
  MusicPlayer.init();
  initCurtain();
  initScrollEffects();
  initLightbox();
  initShimmer();
  initActions();
  initCustomizer();
  initPreWeddingReel();
})();
