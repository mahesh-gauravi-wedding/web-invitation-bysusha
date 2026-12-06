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
      gLink.className = "btn-text-gold ceremony-cal-link";
      gLink.href = buildGoogleCalendarUrl(calPayload);
      gLink.target = "_blank";
      gLink.rel = "noopener noreferrer";
      gLink.textContent = "Google Calendar";

      calActions.append(gLink);

      if (item.mapUrl) {
        calActions.classList.add("has-map");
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

    const forceEnded = Boolean(config.mainEvent && config.mainEvent.forceCountdownEnded);
    const diff = forceEnded ? 0 : targetMs - Date.now();
    const isFinalDay = forceEnded || diff <= 86400000;
    document.body.classList.toggle("final-day", isFinalDay);
    MusicPlayer.setFinalDayMode(isFinalDay);
    if (isFinalDay) {
      FlowerCelebration.activate();
      FireworksCelebration.activate();
    }
    if (diff <= 0) {
      if (daysEl) daysEl.textContent = "00";
      if (hoursEl) hoursEl.textContent = "00";
      if (minsEl) minsEl.textContent = "00";
      if (secsEl) {
        secsEl.textContent = "00";
        if (secsEl.parentElement) secsEl.parentElement.classList.remove("is-ticking");
      }
      if (statusEl) {
        statusEl.hidden = false;
        statusEl.textContent = "The auspicious celebration has arrived!";
      }
      document.body.classList.add("countdown-over");
      return;
    }

    document.body.classList.remove("countdown-over");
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
    finalDayMode: false,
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

    getActiveMusicUrl() {
      if (this.finalDayMode && config.media && config.media.finalDayMusicUrl) {
        return config.media.finalDayMusicUrl;
      }
      return (config.media && config.media.musicUrl) || "";
    },

    getActiveMusicTitle() {
      if (this.finalDayMode && config.media && config.media.finalDayMusicTitle) {
        return config.media.finalDayMusicTitle;
      }
      return (config.media && config.media.musicTitle) || "Music Playing";
    },

    setFinalDayMode(enabled) {
      const next = Boolean(enabled);
      if (this.finalDayMode === next) return;
      this.finalDayMode = next;

      const nextUrl = this.getActiveMusicUrl();
      if (this.audioEl && nextUrl) {
        const curAttr = this.audioEl.getAttribute("src") || "";
        if (curAttr !== nextUrl) {
          const wasPlaying = this.isPlaying && this.mode === "audio" && !this.audioEl.paused;
          this.audioAvailable = null;
          this.audioChecked = false;
          this.audioEl.src = nextUrl;
          try {
            this.audioEl.load();
          } catch (_) {}
          if (wasPlaying && this.mainFactor > 0.02) {
            this.audioEl.volume = Math.max(0, Math.min(1, this.mainCurVol || 0.75 * this.mainFactor));
            this.audioEl.play().catch(() => {});
          }
        }
      }
      this.updateUI();
    },

    init() {
      this.audioEl = $("bgAudio");
      const activeUrl = this.getActiveMusicUrl();
      if (this.audioEl && activeUrl) {
        if (this.audioEl.getAttribute("src") !== activeUrl) {
          this.audioEl.src = activeUrl;
        }
        this.audioEl.volume = 0.75;
        this.audioEl.preload = "auto";

        const skipSilentIntro = () => {
          try {
            if (!this.finalDayMode && this.audioEl.readyState >= 1 && this.audioEl.currentTime < 2.6) {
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
        text.textContent = this.getActiveMusicTitle();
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
      if (this.audioEl && this.getActiveMusicUrl() && this.audioAvailable !== false) {
        try {
          this.mainCurVol = 0.75 * this.mainFactor;
          this.audioEl.volume = this.mainCurVol;
          if (!this.finalDayMode && this.audioEl.readyState >= 1 && this.audioEl.currentTime < 2.6) {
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
                if (!this.finalDayMode && this.audioEl.currentTime < 2.6) {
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
      FlowerCelebration.onCurtainOpened();
      FireworksCelebration.onCurtainOpened();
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
    let scrollRaf = 0;

    function updateScrollEffects() {
      scrollRaf = 0;
      if (document.body.classList.contains("curtain-locked")) {
        if (window.scrollY !== 0) window.scrollTo(0, 0);
        if (progressBar) progressBar.style.width = "0%";
        return;
      }

      const vh = window.innerHeight || 800;
      const scrollTop = Math.max(0, window.scrollY);
      const docHeight = document.documentElement.scrollHeight - vh;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      if (progressBar) progressBar.style.width = `${Math.min(100, Math.max(0, pct))}%`;

      if (venueEl) {
        const vr = venueEl.getBoundingClientRect();
        const triggerY = vh * 0.65;
        const fadeSpan = Math.max(200, vh * 0.55);
        let factor = 1;
        if (vr.bottom < triggerY) {
          factor = Math.max(0, Math.min(1, 1 - (triggerY - vr.bottom) / fadeSpan));
        }
        MusicPlayer.setMainFactor(factor);
      }
    }

    function scheduleScrollEffects() {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScrollEffects);
    }

    window.addEventListener("scroll", scheduleScrollEffects, { passive: true });
    window.addEventListener("resize", scheduleScrollEffects);
    updateScrollEffects();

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

    let shimmerPaused = false;
    let shimmerRaf = 0;

    function tick() {
      shimmerRaf = 0;
      if (shimmerPaused || document.hidden) return;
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

      shimmerRaf = requestAnimationFrame(tick);
    }

    window.setShimmerPaused = (paused) => {
      const next = Boolean(paused);
      if (shimmerPaused === next) return;
      shimmerPaused = next;
      if (shimmerPaused && shimmerRaf) {
        cancelAnimationFrame(shimmerRaf);
        shimmerRaf = 0;
      } else if (!shimmerPaused && !shimmerRaf && !document.hidden) {
        shimmerRaf = requestAnimationFrame(tick);
      }
    };

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && !shimmerPaused && !shimmerRaf) {
        shimmerRaf = requestAnimationFrame(tick);
      }
    });

    resize();
    window.addEventListener("resize", resize);
    shimmerRaf = requestAnimationFrame(tick);
  }

  // --------------------------------------------------------------------------
  // Countdown-End 3D Rose Petals & Flower Shower (Aanya & Rohan Style)
  // --------------------------------------------------------------------------
  const FlowerCelebration = (() => {
    const PETAL_SRCS = [
      "petal-1.png",
      "petal-2.png",
      "petal-3.png",
      "petal-4.png",
      "petal-5.png",
      "petal-6.png",
      "petal-7.png"
    ];

    let initialized = false;
    let activated = false;
    let paused = false;
    let pendingRain = false;
    let rafId = 0;
    let rainInterval = 0;
    let rainStopTimer = 0;
    let layer = null;
    let flyLayer = null;

    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ambient = [];
    const bursts = [];

    let W = window.innerWidth;
    let H = window.innerHeight;
    let sv = 0;
    let lastY = window.scrollY;
    let prevTime = 0;

    function isLockedOrFullscreen() {
      return (
        document.hidden ||
        paused ||
        document.body.classList.contains("curtain-locked") ||
        document.body.classList.contains("reel-fullscreen")
      );
    }

    function createPetalImg(src, size) {
      const el = new Image();
      el.src = src;
      el.alt = "";
      el.width = Math.round(size);
      el.decoding = "async";
      el.draggable = false;
      return el;
    }

    function buildAmbientLayers() {
      if (!layer || !flyLayer || ambient.length > 0) return;
      const mob = W < 600;
      const R = Math.random;
      const N = reduce ? 6 : (mob ? 12 : 28);
      for (let i = 0; i < N; i += 1) {
        const d = Math.pow(R(), 1.35);
        const s = (mob ? 14 : 22) + d * (mob ? 22 : 46);
        const el = createPetalImg(PETAL_SRCS[i % PETAL_SRCS.length], s);
        el.style.opacity = (mob ? 0.52 + d * 0.28 : (d < 0.2 || d > 0.85 ? 0.64 : 0.88)).toFixed(2);
        layer.appendChild(el);
        ambient.push({
          el,
          d,
          s,
          x0: R(),
          y0: R(),
          fall: (mob ? 11 : 14) + d * (mob ? 24 : 34),
          par: 0.08 + d * (mob ? 0.36 : 0.48),
          ph: R() * 6.28,
          amp: (mob ? 10 : 16) + d * (mob ? 20 : 38),
          r0: R() * 360,
          sp: (R() - 0.5) * (mob ? 26 : 34),
          dir: R() < 0.5 ? -1 : 1,
          fl: false
        });
      }

      const NF = reduce ? 4 : (mob ? 8 : 18);
      for (let i = 0; i < NF; i += 1) {
        const d = 0.3 + R() * 0.7;
        const z = R();
        const nr = z < 0.25;
        const fr = z > 0.65;
        const s = nr
          ? (mob ? 28 : 50) + R() * (mob ? 10 : 24)
          : fr
          ? (mob ? 14 : 18) + R() * 6
          : (mob ? 18 : 26) + d * (mob ? 12 : 28);
        const el = createPetalImg(PETAL_SRCS[i % PETAL_SRCS.length], s);
        el.style.zIndex = nr ? "2" : fr ? "0" : "1";
        el.style.opacity = mob ? (fr ? "0.62" : "0.84") : (fr ? "0.7" : "0.94");
        flyLayer.appendChild(el);
        ambient.push({
          el,
          d: nr ? 1 : fr ? 0.2 : d * 0.7,
          s,
          x0: i % 2 ? R() * (mob ? 0.06 : 0.13) : 1 - R() * (mob ? 0.06 : 0.13) - s / Math.max(320, W),
          y0: R(),
          fall: nr ? (mob ? 28 : 34) : fr ? 7 : 10 + d * 18,
          par: nr ? (mob ? 0.45 : 0.62) : fr ? 0.05 : 0.1 + d * 0.34,
          ph: R() * 6.28,
          amp: (mob ? 4 : 6) + d * (mob ? 7 : 12),
          r0: R() * 360,
          sp: (R() - 0.5) * 14,
          dir: R() < 0.5 ? -1 : 1,
          fl: true
        });
      }
    }

    function shower(count, topOnly) {
      if (!activated || !flyLayer || !layer || isLockedOrFullscreen()) return;
      const mob = W < 600;
      const maxBursts = mob ? 28 : 72;
      if (bursts.length >= maxBursts) return;
      const R = Math.random;
      for (let i = 0; i < count; i += 1) {
        if (bursts.length >= maxBursts) break;
        const fl = i % 3 !== 0;
        const s = (mob ? 16 : 24) + R() * (fl ? (mob ? 14 : 30) : (mob ? 18 : 40));
        const src = PETAL_SRCS[(i + Math.floor(R() * PETAL_SRCS.length)) % PETAL_SRCS.length];
        const el = createPetalImg(src, s);
        (fl ? flyLayer : layer).appendChild(el);
        bursts.push({
          el,
          s,
          x: R() * Math.max(40, W - s),
          y: -s - R() * (topOnly ? 30 : H * 0.55),
          vx: (R() - 0.5) * (mob ? 42 : 60),
          vy: (mob ? 52 : 60) + R() * (mob ? 95 : 120),
          g: (mob ? 145 : 175) + R() * 75,
          r: R() * 360,
          vr: (R() - 0.5) * 150,
          t: 0,
          life: 2 + (H * 1.8) / 220 + R() * 2
        });
      }
      startLoop();
    }

    function rain(durationMs) {
      if (!activated || isLockedOrFullscreen()) return;
      clearInterval(rainInterval);
      clearTimeout(rainStopTimer);
      const mob = W < 600;
      const dur = durationMs || (mob ? 3800 : 4500);
      shower(mob ? 2 : 3, true);
      rainInterval = setInterval(() => {
        if (!isLockedOrFullscreen()) {
          shower(mob ? 1 : 2, true);
        }
      }, mob ? 130 : 80);
      rainStopTimer = setTimeout(() => {
        clearInterval(rainInterval);
        rainInterval = 0;
      }, dur);
    }

    function burst(x, y, n) {
      if (!activated || !flyLayer || isLockedOrFullscreen()) return;
      const mob = W < 600;
      const R = Math.random;
      const count = n || (mob ? 9 : 18);
      const maxBursts = mob ? 34 : 84;

      const ring = document.createElement("i");
      ring.className = "flower-burst-ring";
      ring.style.left = `${x - 15}px`;
      ring.style.top = `${y - 15}px`;
      flyLayer.appendChild(ring);
      if (typeof ring.animate === "function") {
        ring.animate(
          [
            { transform: "scale(0.35)", opacity: 0.9 },
            { transform: "scale(2.4)", opacity: 0 }
          ],
          { duration: 520, easing: "ease-out" }
        ).onfinish = () => ring.remove();
      } else {
        setTimeout(() => ring.remove(), 520);
      }

      for (let i = 0; i < count; i += 1) {
        if (bursts.length >= maxBursts) break;
        const s = (mob ? 14 : 16) + R() * (mob ? 16 : 22);
        const el = createPetalImg(PETAL_SRCS[(i + Math.floor(R() * 7)) % 7], s);
        flyLayer.appendChild(el);
        const angle = -Math.PI / 2 + (R() - 0.5) * (mob ? 1.8 : 2.4);
        const vel = (mob ? 210 : 260) + R() * (mob ? 340 : 460);
        bursts.push({
          el,
          s,
          x,
          y,
          vx: Math.cos(angle) * vel,
          vy: Math.sin(angle) * vel,
          g: 420,
          r: R() * 360,
          vr: (R() - 0.5) * 420,
          t: 0,
          life: 3 + R() * 2
        });
      }
      startLoop();
    }

    function tick(now) {
      rafId = 0;
      if (!activated || isLockedOrFullscreen()) {
        prevTime = 0;
        return;
      }
      if (!prevTime) prevTime = now;
      const dt = Math.min(0.05, (now - prevTime) / 1000);
      prevTime = now;

      const t = now / 1000;
      const y = window.scrollY;
      const v = (y - lastY) / Math.max(dt, 0.001);
      lastY = y;
      sv += (Math.max(-3000, Math.min(3000, v)) - sv) * 0.07;

      for (let i = 0; i < ambient.length; i += 1) {
        const p = ambient[i];
        const span = H + p.s * 2;
        const yy = (((p.y0 * span + (reduce ? 0 : t * p.fall) - y * p.par) % span) + span) % span - p.s;
        const xx = p.x0 * W + Math.sin(t * 0.6 + p.ph) * p.amp + sv * 0.025 * (p.d + 0.3) * p.dir;
        const rot = p.r0 + (reduce ? 0 : t * p.sp) + y * 0.1 * p.dir + sv * 0.012 * p.dir;
        const rx = Math.sin(t * 0.9 + p.ph) * (p.fl ? 25 : 55);
        p.el.style.transform = `translate3d(${xx.toFixed(1)}px,${yy.toFixed(1)}px,0) rotate(${rot.toFixed(1)}deg) rotateX(${rx.toFixed(1)}deg)`;
      }

      for (let i = bursts.length - 1; i >= 0; i -= 1) {
        const b = bursts[i];
        b.t += dt;
        b.vy += b.g * dt;
        b.vx += Math.sin(b.t * 1.6 + b.r) * 70 * dt;
        b.vx *= 0.985;
        b.vy *= 0.985;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.r += b.vr * dt;
        b.el.style.transform = `translate3d(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px,0) rotate(${b.r.toFixed(1)}deg) rotateX(${(Math.sin(b.t * 4) * 60).toFixed(1)}deg)`;
        if (b.y > H + 150 || b.x < -300 || b.x > W + 300 || b.t > b.life) {
          b.el.remove();
          bursts.splice(i, 1);
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (!activated || rafId || isLockedOrFullscreen()) return;
      prevTime = 0;
      lastY = window.scrollY;
      rafId = requestAnimationFrame(tick);
    }

    function stopLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      clearInterval(rainInterval);
      clearTimeout(rainStopTimer);
      rainInterval = 0;
      prevTime = 0;
    }

    function init() {
      if (initialized) return;
      initialized = true;
      layer = $("petals");
      flyLayer = $("flowers");

      window.addEventListener(
        "resize",
        () => {
          if (window.innerWidth !== W) {
            W = window.innerWidth;
            H = window.innerHeight;
          } else {
            H = Math.max(H, window.innerHeight);
          }
        },
        { passive: true }
      );

      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          stopLoop();
        } else if (activated) {
          startLoop();
        }
      });

      document.addEventListener("pointerdown", (e) => {
        if (!activated || isLockedOrFullscreen()) return;
        const t = e.target.closest(".btn-gold, .btn-outline, .btn-text-gold, .family-house-pill, .music-toggle-btn");
        if (!t) return;
        const r = t.getBoundingClientRect();
        const mob = W < 600;
        burst(r.left + r.width / 2, r.top + r.height / 2, t.classList.contains("btn-text-gold") ? 6 : (mob ? 9 : 15));
      });
    }

    function activate() {
      if (!initialized) init();
      const firstActivation = !activated;
      activated = true;
      buildAmbientLayers();
      if (firstActivation) {
        if (document.body.classList.contains("curtain-locked")) {
          pendingRain = true;
        } else {
          startLoop();
          if (!reduce) rain();
        }
      } else {
        startLoop();
      }
    }

    function onCurtainOpened() {
      if (!activated) return;
      startLoop();
      if (pendingRain && !reduce) {
        pendingRain = false;
        setTimeout(rain, 220);
      }
    }

    function setPaused(next) {
      const want = Boolean(next);
      if (paused === want) return;
      paused = want;
      if (paused) {
        stopLoop();
      } else if (activated) {
        startLoop();
      }
    }

    return { init, activate, onCurtainOpened, setPaused, rain, burst };
  })();

  // --------------------------------------------------------------------------
  // Countdown-End Fireworks & Firecrackers (Countdown.html Style, Light/Dark Tuned)
  // --------------------------------------------------------------------------
  const FireworksCelebration = (() => {
    const HUES = [38, 340, 24, 315, 200, 145, 355];
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let initialized = false;
    let activated = false;
    let paused = false;
    let pendingShow = false;
    let launching = false;
    let launchToken = 0;
    let raf = 0;
    let last = 0;
    let repeatTimer = 0;
    let initialShowDone = false;

    let cv = null;
    let cx = null;
    let sv = null;
    let sx = null;

    let W = 0;
    let H = 0;
    let K = 1;
    let rockets = [];
    let sparks = [];
    let glows = [];
    let puffs = [];
    const timers = [];

    function rnd(a, b) {
      return a + Math.random() * (b - a);
    }

    function isLockedOrFullscreen() {
      return (
        document.hidden ||
        paused ||
        document.body.classList.contains("curtain-locked") ||
        document.body.classList.contains("reel-fullscreen")
      );
    }

    function size() {
      if (!cv || !sv || !cx || !sx) return;
      W = window.innerWidth;
      H = window.innerHeight;
      const mob = W < 600;
      const r = Math.min(window.devicePixelRatio || 1, mob ? 1.25 : 2);
      K = mob ? Math.min(W / 370, H / 720, 0.96) : Math.min(W, 480) / 390;
      cv.width = sv.width = Math.max(1, Math.round(W * r));
      cv.height = sv.height = Math.max(1, Math.round(H * r));
      cx.setTransform(r, 0, 0, r, 0, 0);
      sx.setTransform(r, 0, 0, r, 0, 0);
    }

    function addSpark(x, y, vx, vy, l, h, dr, g, w, o) {
      const mob = W < 600;
      const maxSparks = mob ? 420 : 1250;
      if (sparks.length >= maxSparks) return;
      const p = {
        x,
        y,
        vx,
        vy,
        l,
        m: l,
        h,
        dr,
        g,
        w,
        tw: false,
        cr: false,
        gl: false,
        sp: false,
        em: false
      };
      if (o) {
        for (const k in o) p[k] = o[k];
      }
      sparks.push(p);
    }

    function launch(tx, ty) {
      const mob = W < 600;
      const n = Math.round(rnd(mob ? 40 : 48, mob ? 52 : 62));
      rockets.push({ x0: rnd(W * 0.2, W * 0.8), tx, ty, f: 0, n, x: 0, y: H });
    }

    function burst(x, y) {
      const mob = W < 600;
      const density = mob ? 0.54 : 1;
      const vxScale = mob ? 0.78 : 1;
      const h = HUES[Math.floor(Math.random() * HUES.length)];
      const r = Math.random();
      const em = h === 38 || h === 24 || h === 340 || h === 355;

      if (r < 0.28) {
        const cnt = Math.round(100 * density);
        for (let i = 0; i < cnt; i += 1) {
          const a = rnd(0, 6.283);
          const v = 6.8 * K * rnd(0.8, 1);
          addSpark(x, y, Math.cos(a) * v * vxScale, Math.sin(a) * v, rnd(70, 96), h, 0.955, 0.03, mob ? 1.8 : 2.0, {
            tw: Math.random() < 0.2,
            cr: Math.random() < (mob ? 0.05 : 0.08),
            em
          });
        }
      } else if (r < 0.5) {
        const cnt = Math.round(110 * density);
        for (let i = 0; i < cnt; i += 1) {
          const a = rnd(0, 6.283);
          const v = 7.2 * K * rnd(0.7, 1);
          addSpark(x, y, Math.cos(a) * v * vxScale, Math.sin(a) * v, rnd(76, 100), h, 0.957, 0.03, mob ? 1.7 : 1.8, {
            gl: true,
            em
          });
        }
      } else if (r < 0.66) {
        const ringCnt = Math.round(72 * density);
        const coreCnt = Math.round(26 * density);
        for (let i = 0; i < ringCnt; i += 1) {
          const a = (i / ringCnt) * 6.283;
          const v = 6.2 * K;
          addSpark(x, y, Math.cos(a) * v * vxScale, Math.sin(a) * v, 84, h, 0.955, 0.028, mob ? 1.9 : 2.2);
        }
        for (let i = 0; i < coreCnt; i += 1) {
          const a = rnd(0, 6.283);
          const v = 2.4 * K * rnd(0.3, 1);
          addSpark(x, y, Math.cos(a) * v * vxScale, Math.sin(a) * v, 64, 38, 0.95, 0.03, 1.5);
        }
      } else if (r < 0.82) {
        const cnt = Math.round(14 * density);
        for (let i = 0; i < cnt; i += 1) {
          const a = rnd(0, 6.283);
          const v = 5.8 * K * rnd(0.8, 1);
          addSpark(x, y, Math.cos(a) * v * vxScale, Math.sin(a) * v, 54, h, 0.96, 0.03, 2.2, {
            sp: true,
            gl: true
          });
        }
      } else {
        const cnt = Math.round(84 * density);
        for (let i = 0; i < cnt; i += 1) {
          const a = rnd(0, 6.283);
          const v = 4.0 * K * rnd(0.6, 1);
          addSpark(x, y, Math.cos(a) * v * vxScale, Math.sin(a) * v, rnd(120, 148), 38, 0.972, 0.045, 1.6, {
            gl: true,
            em: true
          });
        }
      }

      if (!reduce && glows.length < (mob ? 4 : 8)) glows.push({ x, y, h, a: mob ? 0.11 : 0.14 });
      if (!mob) {
        for (let i = 0; i < 3; i += 1) {
          if (puffs.length >= 12) break;
          puffs.push({
            x: x + rnd(-30, 30) * K,
            y: y + rnd(-30, 30) * K,
            r: rnd(38, 66) * K,
            l: 0,
            m: rnd(200, 290),
            vx: rnd(0.05, 0.25),
            vy: rnd(-0.06, 0.04),
            h
          });
        }
      }
    }

    function loop(now) {
      raf = 0;
      if (!activated || isLockedOrFullscreen()) {
        last = 0;
        return;
      }
      const q = Math.min(3, Math.max(0.2, (now - (last || now)) / 16.667));
      last = now;
      const mob = W < 600;

      if (!mob && sx) {
        sx.clearRect(0, 0, W, H);
        puffs = puffs.filter((p) => {
          p.l += q;
          p.x += p.vx * q;
          p.y += p.vy * q;
          const u = p.l / p.m;
          if (u >= 1) return false;
          const a = Math.min(u * 8, 1) * (1 - u) * 0.085;
          const R = p.r * (1 + u * 1.55);
          const s = 18 + 44 * Math.max(0, 1 - u * 4);
          const gr = sx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
          gr.addColorStop(0, `hsla(${p.h},${s}%,48%,${a})`);
          gr.addColorStop(1, `hsla(${p.h},${s}%,48%,0)`);
          sx.fillStyle = gr;
          sx.fillRect(p.x - R, p.y - R, R * 2, R * 2);
          return true;
        });
      } else {
        puffs.length = 0;
      }

      cx.globalCompositeOperation = "destination-out";
      cx.fillStyle = `rgba(0,0,0,${Math.min(0.52, 0.25 * q)})`;
      cx.fillRect(0, 0, W, H);
      cx.globalCompositeOperation = "source-over";
      cx.lineCap = "round";

      glows = glows.filter((g) => {
        const R = (mob ? 150 : 210) * K;
        const gr = cx.createRadialGradient(g.x, g.y, 0, g.x, g.y, R);
        gr.addColorStop(0, `hsla(${g.h},95%,52%,${g.a})`);
        gr.addColorStop(1, `hsla(${g.h},95%,52%,0)`);
        cx.fillStyle = gr;
        cx.fillRect(g.x - R, g.y - R, R * 2, R * 2);
        g.a *= Math.pow(0.89, q);
        return g.a > 0.005;
      });

      rockets = rockets.filter((r) => {
        r.f += q;
        const t = Math.min(1, r.f / r.n);
        const e = 1 - Math.pow(1 - t, 2.2);
        r.x = r.x0 + (r.tx - r.x0) * t + Math.sin(r.f * 0.6) * 0.8;
        r.y = H + (r.ty - H) * e;
        addSpark(r.x, r.y, rnd(-0.4, 0.4), rnd(0.3, 1), rnd(14, 22), 38, 0.92, 0.02, 1.4);
        cx.fillStyle = "rgba(217,119,6,0.95)";
        cx.beginPath();
        cx.arc(r.x, r.y, mob ? 2.6 : 3.0, 0, 6.283);
        cx.fill();
        cx.fillStyle = "#fff8dc";
        cx.beginPath();
        cx.arc(r.x, r.y, mob ? 1.4 : 1.6, 0, 6.283);
        cx.fill();
        if (t >= 1) {
          burst(r.x, r.y);
          return false;
        }
        return true;
      });

      let j = 0;
      const glitterCap = mob ? 320 : 1000;
      for (let i = 0; i < sparks.length; i += 1) {
        const p = sparks[i];
        const ox = p.x;
        const oy = p.y;
        const dq = Math.pow(p.dr, q);
        p.vx *= dq;
        p.vy = p.vy * dq + p.g * q;
        p.x += p.vx * q;
        p.y += p.vy * q;
        p.l -= q;

        if (p.sp && p.l < p.m * 0.6) {
          const b = Math.atan2(p.vy, p.vx) + 0.785;
          for (let k = 0; k < 4; k += 1) {
            const a = b + k * 1.571;
            addSpark(p.x, p.y, Math.cos(a) * 3 * K * (mob ? 0.8 : 1), Math.sin(a) * 3 * K, 32, p.h, 0.94, 0.03, 1.6);
          }
          continue;
        }

        if (p.l <= 0) {
          if (p.cr && !reduce) {
            const crCnt = mob ? 2 : 4;
            for (let c = 0; c < crCnt; c += 1) {
              const a2 = rnd(0, 6.283);
              const v = rnd(0.5, 2.0) * K;
              addSpark(p.x, p.y, Math.cos(a2) * v, Math.sin(a2) * v, 11, 355, 0.9, 0.02, 1.3);
            }
          }
          continue;
        }

        if (p.gl && p.l > 20 && Math.random() < (mob ? 0.22 : 0.34) && sparks.length < glitterCap) {
          addSpark(p.x, p.y, rnd(-0.3, 0.3), rnd(0, 0.5), rnd(14, 24), p.h, 0.9, 0.02, 1.0);
        }

        const u = p.l / p.m;
        const al = Math.min(1, u * 2.2) * (p.tw && Math.floor(p.l) % 5 < 2 ? 0.28 : 1);
        const hh = p.em ? p.h + (15 - p.h) * (1 - Math.min(1, u * 3)) : p.h;
        const lit = 40 + 28 * u * u;
        cx.strokeStyle = `hsla(${hh},96%,${lit}%,${al})`;
        cx.lineWidth = p.w;
        cx.beginPath();
        cx.moveTo(ox, oy);
        cx.lineTo(p.x, p.y);
        cx.stroke();

        if (u > 0.55 && p.w >= 1.5) {
          cx.strokeStyle = `hsla(${hh},100%,76%,${al * 0.7})`;
          cx.lineWidth = Math.max(0.8, p.w * 0.48);
          cx.stroke();
        }
        sparks[j++] = p;
      }
      sparks.length = j;

      if (rockets.length || sparks.length || glows.length || puffs.length || launching) {
        raf = requestAnimationFrame(loop);
      } else {
        cx.clearRect(0, 0, W, H);
        if (sx) sx.clearRect(0, 0, W, H);
        scheduleRepeat(5000);
      }
    }

    function clearTimers() {
      clearTimeout(repeatTimer);
      repeatTimer = 0;
      while (timers.length) clearTimeout(timers.pop());
    }

    function scheduleRepeat(delayMs) {
      if (!activated || launching || repeatTimer || isLockedOrFullscreen()) return;
      repeatTimer = setTimeout(() => {
        repeatTimer = 0;
        if (!activated || isLockedOrFullscreen()) return;
        FlowerCelebration.rain(3400);
        launchShow(true);
      }, delayMs);
    }

    function stopAll() {
      launchToken += 1;
      launching = false;
      clearTimers();
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      last = 0;
      rockets = [];
      sparks = [];
      glows = [];
      puffs = [];
      if (cx) cx.clearRect(0, 0, W, H);
      if (sx) sx.clearRect(0, 0, W, H);
    }

    function launchShow(isRepeatWave) {
      if (!activated || isLockedOrFullscreen()) return;
      size();
      clearTimers();
      launchToken += 1;
      const myToken = launchToken;
      launching = true;

      const mob = W < 600;
      const isShortRepeat = Boolean(isRepeatWave || initialShowDone);
      const showMs = reduce ? 2400 : (isShortRepeat ? 2600 : 15000);
      initialShowDone = true;
      const startAt = performance.now();
      let wave = 0;

      function skyX() {
        return mob ? rnd(W * 0.16, W * 0.84) : rnd(W * 0.12, W * 0.88);
      }
      function skyY(high) {
        return high ? rnd(H * 0.14, H * 0.34) : rnd(H * 0.32, H * 0.52);
      }

      // Opening dual salute
      launch(skyX(), skyY(false));
      if (!reduce) {
        launch(skyX(), skyY(true));
      }

      if (!isShortRepeat && !reduce) {
        // Sync fresh flower showers every 5s during the 15s opening display
        timers.push(setTimeout(() => FlowerCelebration.rain(3600), 5000));
        timers.push(setTimeout(() => FlowerCelebration.rain(3600), 10000));
      }

      function next() {
        if (myToken !== launchToken || isLockedOrFullscreen()) {
          launching = false;
          return;
        }
        const elapsed = performance.now() - startAt;
        if (elapsed >= showMs) {
          launching = false;
          return;
        }

        const progress = elapsed / showMs;
        const finale = !reduce && (isShortRepeat || progress >= 0.68);

        launch(skyX(), skyY(wave % 2 === 1));
        if (!reduce && (finale || wave % 3 === 1)) {
          launch(skyX(), skyY(wave % 2 === 0));
        }
        if (finale && !mob && progress > 0.84) {
          launch(skyX(), skyY(true));
        }

        wave += 1;
        const delay = reduce
          ? 1100
          : finale
          ? (mob ? 380 : 270)
          : (mob ? 520 : 450);
        timers.push(setTimeout(next, delay));
      }

      timers.push(setTimeout(next, reduce ? 900 : 460));
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(loop);
      }
    }

    function init() {
      if (initialized) return;
      initialized = true;
      cv = $("fx");
      sv = $("smoke");
      if (!cv || !sv) return;
      cx = cv.getContext("2d");
      sx = sv.getContext("2d");

      size();
      window.addEventListener("resize", size, { passive: true });
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          stopAll();
        } else if (activated && !pendingShow && !isLockedOrFullscreen()) {
          scheduleRepeat(5000);
        }
      });
    }

    function activate() {
      if (!initialized) init();
      const firstActivation = !activated;
      activated = true;
      if (firstActivation) {
        if (document.body.classList.contains("curtain-locked")) {
          pendingShow = true;
        } else {
          launchShow(false);
        }
      }
    }

    function onCurtainOpened() {
      if (!activated) return;
      if (pendingShow) {
        pendingShow = false;
        setTimeout(() => launchShow(false), 360);
      }
    }

    function setPaused(next) {
      const want = Boolean(next);
      if (paused === want) return;
      paused = want;
      if (paused) {
        stopAll();
      } else if (activated && !pendingShow && !isLockedOrFullscreen()) {
        scheduleRepeat(5000);
      }
    }

    return { init, activate, onCurtainOpened, setPaused, launchShow };
  })();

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
  // Pre-Wedding Shoot Pinned Scroll-Driven Card Pile (Zero-Reflow GPU Mode)
  // --------------------------------------------------------------------------
  function initPreWeddingReel() {
    const stack = $("prewedding-gallery");
    const pin = $("preweddingPin");
    const bg = $("preweddingBg");
    const frame = $("preweddingFrame");
    const reel = $("preweddingReel");
    const hint = $("preweddingHint");
    const counterText = $("preweddingCounterText");
    const ttl = $("preweddingTtl");
    const photos = config.media.preWeddingPhotos || [];
    if (!stack || !pin || !reel || photos.length < 2) return;

    const n = photos.length;
    stack.style.height = `${Math.round((n + 1.1) * 78)}vh`;

    const cards = [];
    const imgs = [];
    let pos = 0;
    let curU = 0;
    let tarU = 0;
    let lastTickT = 0;
    let lastDir = 1;
    let touchActive = false;
    let idleT = null;
    let snapT = null;
    let snapRaf = 0;
    let isSnapping = false;
    let full = false;
    let lastFull = false;
    let lastBgSquare = false;
    let hintVisible = false;
    let raf = 0;
    let holdUntil = 0;
    let holdY = 0;
    let lastHeldIdx = -1;
    const PHOTO_HOLD_MS = 500;

    let vw = window.innerWidth || 390;
    let vh = pin.clientHeight || window.innerHeight || 800;
    let total = 1;
    let h0 = Math.min(vh * 0.58, 496);
    let w0 = Math.min(vw * 0.88, 352, Math.round(h0 * 0.67));
    let wEnd = Math.min(vw * 0.88, 352);
    let hEnd = Math.min(vh * 0.58, 496, Math.round(wEnd * (881 / 1024)));
    let mt0 = Math.min(vh * 0.06, 44);

    photos.forEach((p, i) => {
      const c = document.createElement("div");
      c.className = "prewedding-card";
      c.style.zIndex = String(n - i);
      c.style.display = i < 4 ? "flex" : "none";

      const img = new Image();
      img.alt = p.alt || `Pre-Wedding Photo ${i + 1}`;
      img.decoding = "async";
      if (i < 4) {
        img.loading = i === 0 ? "eager" : "lazy";
        img.src = p.src;
      } else {
        img.dataset.src = p.src;
      }
      c.appendChild(img);
      if (i === 0) {
        img.addEventListener("click", () => {
          if (document.body.classList.contains("curtain-locked")) return;
          if (curU < 0.98) {
            const top = stack.getBoundingClientRect().top;
            const baseY = window.scrollY + top;
            const targetY = baseY + (1 / (n + 1)) * total;
            animateScrollTo(targetY, 720);
          }
        });
      }
      reel.appendChild(c);
      cards.push(c);
      imgs.push(img);
    });

    if (counterText) {
      counterText.textContent = `1 / ${n}`;
    }

    function ensureLoaded(idx) {
      for (let k = Math.max(0, idx); k <= Math.min(n - 1, idx + 4); k += 1) {
        const im = imgs[k];
        if (im && im.dataset.src) {
          im.src = im.dataset.src;
          delete im.dataset.src;
        }
      }
    }

    function measure() {
      vw = Math.max(1, window.innerWidth || 390);
      vh = Math.max(1, pin.clientHeight || window.innerHeight || 800);
      total = Math.max(1, stack.offsetHeight - vh);
      h0 = Math.min(vh * 0.58, 496);
      w0 = Math.min(vw * 0.88, 352, Math.round(h0 * 0.67));
      const lastImg = imgs[n - 1];
      const lastRatio = (lastImg && lastImg.naturalWidth && lastImg.naturalHeight)
        ? lastImg.naturalWidth / lastImg.naturalHeight
        : 1024 / 881;
      wEnd = Math.min(vw * 0.88, 352, Math.round(h0 * lastRatio));
      hEnd = Math.min(h0, Math.round(wEnd / lastRatio));
      mt0 = Math.min(vh * 0.06, 44);
    }

    // Pile offsets for cards stacked behind the active card (depth 0..3)
    const PILE_SLOTS = [
      { x: 0, y: 0, rot: 0, scale: 1 },
      { x: 18, y: 12, rot: 5.5, scale: 0.955 },
      { x: -18, y: 20, rot: -5.5, scale: 0.91 },
      { x: 10, y: 28, rot: 3.2, scale: 0.865 }
    ];

    function smooth01(x) {
      const c = Math.max(0, Math.min(1, x));
      return c * c * (3 - 2 * c);
    }

    function samplePileSlot(depth) {
      const d = Math.max(0, Math.min(3, depth));
      const lo = Math.floor(d);
      const hi = Math.min(3, lo + 1);
      const t = smooth01(d - lo);
      const a = PILE_SLOTS[lo];
      const b = PILE_SLOTS[hi];
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        rot: a.rot + (b.rot - a.rot) * t,
        scale: a.scale + (b.scale - a.scale) * t
      };
    }

    function renderCards(yOffsetPx) {
      const base = Math.min(n - 2, Math.max(0, Math.floor(pos)));
      const f = pos - base;
      ensureLoaded(base);

      if (counterText) {
        const activeIdx = Math.min(n - 1, Math.round(pos));
        counterText.textContent = `${activeIdx + 1} / ${n}`;
      }

      const peelEase = smooth01(f);
      const peelFade = 1 - smooth01((f - 0.18) / 0.74);

      for (let i = 0; i < n; i += 1) {
        const c = cards[i];
        if (i === base) {
          c.style.display = "flex";
          c.style.willChange = "transform, opacity";
          const dir = i % 2 === 0 ? -1 : 1;
          const liftY = yOffsetPx - peelEase * Math.min(vh * 0.68, 480);
          const liftX = peelEase * dir * 32;
          const liftRot = peelEase * dir * 8.5;
          const liftScale = 1 + 0.025 * Math.sin(peelEase * Math.PI) - 0.04 * peelEase;
          c.style.transform = `translate3d(${liftX.toFixed(1)}px, ${liftY.toFixed(1)}px, 0) rotate(${liftRot.toFixed(2)}deg) scale(${liftScale.toFixed(4)})`;
          c.style.opacity = String(peelFade.toFixed(3));
        } else if (i > base && i <= base + 4) {
          const depth = (i - base) - peelEase;
          if (depth <= 3.35) {
            c.style.display = "flex";
            c.style.willChange = "transform, opacity";
            const slot = samplePileSlot(depth);
            const y = yOffsetPx + slot.y;
            c.style.transform = `translate3d(${slot.x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${slot.rot.toFixed(2)}deg) scale(${slot.scale.toFixed(4)})`;
            const fadeIn = depth > 2.4 ? 1 - smooth01((depth - 2.4) / 0.9) : 1;
            c.style.opacity = String(fadeIn.toFixed(3));
          } else if (c.style.display !== "none") {
            c.style.display = "none";
            c.style.willChange = "auto";
          }
        } else {
          if (c.style.display !== "none") {
            c.style.display = "none";
            c.style.willChange = "auto";
          }
        }
      }
    }

    function apply(u) {
      curU = u;
      const t = Math.max(0, Math.min(n - 1, u - 1));

      let e = u < 1 ? u : (u > n ? 1 - (u - n) : 1);
      e = Math.max(0, Math.min(1, e));
      e = e * e * (3 - 2 * e);

      const yOff = (1 - e) * mt0;

      if (bg) {
        bg.style.opacity = String(e.toFixed(3));
        if (e > 0.005) {
          const bw = u > n ? wEnd : w0;
          const bh = u > n ? hEnd : h0;
          const sx = Math.max(0.01, (bw + (vw - bw) * e) / vw);
          const sy = Math.max(0.01, (bh + (vh - bh) * e) / vh);
          bg.style.transform = `translate3d(0, ${yOff.toFixed(1)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
          const isSquare = e > 0.92;
          if (isSquare !== lastBgSquare) {
            lastBgSquare = isSquare;
            bg.style.borderRadius = isSquare ? "0px" : "24px";
          }
        }
      }

      if (ttl) {
        ttl.style.opacity = String(Math.max(0, 1 - e * 1.6).toFixed(3));
      }

      full = e > 0.94;
      if (full !== lastFull) {
        lastFull = full;
        document.body.classList.toggle("reel-fullscreen", full);
        if (typeof window.setShimmerPaused === "function") {
          window.setShimmerPaused(full);
        }
        FlowerCelebration.setPaused(full);
        FireworksCelebration.setPaused(full);
      }

      let preFactor = 0;
      if (u > 0.04 && u < n + 0.96) {
        preFactor = e;
      }
      MusicPlayer.setPreFactor(preFactor);

      const i = Math.min(Math.floor(t), n - 2);
      const f = t - i;
      const g = smooth01((f - 0.03) / 0.94);
      pos = i + g;
      renderCards(yOff);
    }

    function cancelSnap() {
      clearTimeout(snapT);
      if (snapRaf) {
        cancelAnimationFrame(snapRaf);
        snapRaf = 0;
      }
      isSnapping = false;
    }

    function animateScrollTo(targetY, customDuration) {
      cancelSnap();
      const startY = window.scrollY;
      const dist = targetY - startY;
      if (Math.abs(dist) < 2) return;
      isSnapping = true;
      const startTime = performance.now();
      const duration = customDuration || Math.min(620, Math.max(360, Math.abs(dist) * 0.72));

      function step(now) {
        const p = Math.min(1, (now - startTime) / duration);
        const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        window.scrollTo({ top: startY + dist * eased, behavior: "instant" });
        if (p < 1) {
          snapRaf = requestAnimationFrame(step);
        } else {
          snapRaf = 0;
          isSnapping = false;
        }
      }
      snapRaf = requestAnimationFrame(step);
    }

    function snapIfHalfway() {
      if (touchActive || document.body.classList.contains("curtain-locked")) return;
      if (performance.now() < holdUntil) return;
      if (curU <= 0.04 || curU >= n + 0.96) return;

      let targetU = null;
      const base = Math.floor(pos);
      const frac = pos - base;

      if (frac > 0.02 && frac < 0.98) {
        const threshold = lastDir >= 0 ? 0.24 : 0.76;
        const targetIdx = frac >= threshold ? base + 1 : base;
        targetU = 1 + targetIdx;
      } else if (curU > 0.06 && curU < 0.94) {
        targetU = curU >= (lastDir >= 0 ? 0.3 : 0.7) ? 1 : 0;
      } else if (curU > n + 0.06 && curU < n + 0.94) {
        targetU = curU >= n + (lastDir >= 0 ? 0.35 : 0.65) ? n + 1 : n;
      }

      if (targetU !== null) {
        const top = stack.getBoundingClientRect().top;
        const baseY = window.scrollY + top;
        const targetY = baseY + (targetU / (n + 1)) * total;
        animateScrollTo(targetY);
      }
    }

    function showHint() {
      const r = stack.getBoundingClientRect();
      if (hint && r.top <= 0 && r.bottom >= vh && pos < n - 1 - 0.01 && full) {
        hintVisible = true;
        hint.classList.remove("hide");
      }
    }

    function triggerPhotoHold(photoIdx) {
      lastHeldIdx = photoIdx;
      holdUntil = performance.now() + PHOTO_HOLD_MS;
      const top = stack.getBoundingClientRect().top;
      const baseY = window.scrollY + top;
      holdY = baseY + ((1 + photoIdx) / (n + 1)) * total;
      tarU = 1 + photoIdx;
      cancelSnap();
      if (Math.abs(window.scrollY - holdY) > 1) {
        window.scrollTo({ top: holdY, behavior: "instant" });
      }
    }

    function syncTargetFromScroll() {
      if (performance.now() < holdUntil) {
        if (Math.abs(window.scrollY - holdY) > 1) {
          window.scrollTo({ top: holdY, behavior: "instant" });
        }
        return;
      }

      const top = stack.getBoundingClientRect().top;
      if (top < vh * 1.4) ensureLoaded(0);
      const raw = (-top / total) * (n + 1);
      const nextU = Math.max(0, Math.min(n + 1, raw));

      if (!isSnapping && Math.abs(nextU - tarU) > 0.0005) {
        if (nextU > tarU) {
          lastDir = 1;
          for (let k = 1; k <= n - 1; k += 1) {
            if (tarU < 1 + k && nextU >= 1 + k && lastHeldIdx !== k) {
              triggerPhotoHold(k);
              return;
            }
          }
        } else {
          lastDir = -1;
          for (let k = n - 2; k >= 0; k -= 1) {
            if (tarU > 1 + k && nextU <= 1 + k && lastHeldIdx !== k) {
              triggerPhotoHold(k);
              return;
            }
          }
        }
      } else if (Math.abs(nextU - tarU) > 0.0005) {
        lastDir = nextU > tarU ? 1 : -1;
      }

      if (nextU < 0.85 || nextU > n + 0.15) {
        lastHeldIdx = -1;
      }

      tarU = nextU;
    }

    function tick(ts) {
      raf = 0;
      if (document.body.classList.contains("curtain-locked")) return;
      syncTargetFromScroll();
      const dt = Math.min(0.05, Math.max(0.001, (ts - (lastTickT || ts)) / 1000));
      lastTickT = ts;
      const diff = tarU - curU;
      if (Math.abs(diff) > 0.0004) {
        const alpha = 1 - Math.exp(-10 * dt);
        apply(curU + diff * alpha);
        raf = requestAnimationFrame(tick);
      } else {
        lastTickT = 0;
        apply(tarU);
      }
    }

    function update() {
      raf = 0;
      lastTickT = 0;
      if (document.body.classList.contains("curtain-locked")) return;
      syncTargetFromScroll();
      apply(tarU);
    }

    function onScroll() {
      if (document.body.classList.contains("curtain-locked")) return;
      if (!raf) raf = requestAnimationFrame(tick);

      if (!isSnapping) {
        cancelSnap();
        snapT = setTimeout(snapIfHalfway, 280);
      }

      if (hintVisible && hint) {
        hintVisible = false;
        hint.classList.add("hide");
      }
      clearTimeout(idleT);
      idleT = setTimeout(showHint, 3000);
    }

    window.addEventListener("touchstart", () => { touchActive = true; cancelSnap(); }, { passive: true });
    window.addEventListener("touchmove", (e) => {
      if (performance.now() < holdUntil) {
        e.preventDefault();
      }
    }, { passive: false });
    window.addEventListener("touchend", () => {
      touchActive = false;
      clearTimeout(snapT);
      snapT = setTimeout(snapIfHalfway, 280);
    }, { passive: true });
    window.addEventListener("wheel", (e) => {
      if (performance.now() < holdUntil) {
        e.preventDefault();
        return;
      }
      cancelSnap();
    }, { passive: false });

    window.refreshPreWeddingReel = () => {
      measure();
      update();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", () => {
      measure();
      if (!raf) raf = requestAnimationFrame(update);
    });

    measure();
    apply(0);
    update();
  }

  // --------------------------------------------------------------------------
  // Scroll & Tap Interactive Resting Rose Petals
  // --------------------------------------------------------------------------
  function initInteractivePetals() {
    const layer = $("interactivePetals");
    if (!layer) return;

    // Clustered like real rose petals resting on the invitation edges & corners
    const specs = [
      { src: "petal-1.png", rx: 0.04, ry: 0.13, baseRot: -28, size: 96, depth: 0.65, swayX: 22, travelY: 42 },
      { src: "petal-2.png", rx: 0.96, ry: 0.24, baseRot: 36, size: 92, depth: 0.8, swayX: -24, travelY: 54 },
      { src: "petal-3.png", rx: 0.02, ry: 0.48, baseRot: 22, size: 78, depth: 0.52, swayX: 18, travelY: 36 },
      { src: "petal-4.png", rx: 0.97, ry: 0.61, baseRot: -42, size: 98, depth: 0.9, swayX: -22, travelY: 58 },
      // Overlapping bottom-left pair (like the photo)
      { src: "petal-5.png", rx: 0.06, ry: 0.86, baseRot: -18, size: 102, depth: 0.72, swayX: 20, travelY: 46 },
      { src: "petal-6.png", rx: 0.16, ry: 0.92, baseRot: 28, size: 88, depth: 0.95, swayX: 16, travelY: 38 },
      // Bottom-right accent
      { src: "petal-7.png", rx: 0.92, ry: 0.89, baseRot: -32, size: 90, depth: 0.78, swayX: -20, travelY: 44 }
    ];

    let vw = window.innerWidth || 390;
    let vh = window.innerHeight || 800;
    let lastScrollY = window.scrollY || 0;
    let scrollVel = 0;
    let rafId = 0;
    let lastT = 0;
    const glints = [];

    function spawnGlints(cx, cy) {
      for (let g = 0; g < 4; g += 1) {
        const dot = document.createElement("span");
        dot.className = "interactive-petal-glint";
        layer.appendChild(dot);
        const angle = (Math.PI * 2 * g) / 4 + Math.random() * 0.9;
        const speed = 45 + Math.random() * 55;
        glints.push({
          el: dot,
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 24,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.25
        });
      }
    }

    const petals = specs.map((spec, idx) => {
      const img = new Image();
      img.src = spec.src;
      img.alt = "";
      img.className = "interactive-petal";
      img.decoding = "async";
      img.loading = "lazy";
      const mobileScale = vw < 600 ? 0.68 : 1;
      const w = Math.round(spec.size * mobileScale);
      img.style.width = `${w}px`;
      img.style.zIndex = String(10 + idx);

      const state = {
        el: img,
        spec,
        w,
        ox: 0,
        oy: 0,
        or: 0,
        vx: 0,
        vy: 0,
        vr: 0,
        lift: 0,
        vLift: 0,
        phase: idx * 1.2
      };

      function nudge(strength, withGlints) {
        const dirX = spec.rx < 0.5 ? 1 : -1;
        state.vx += dirX * (130 + Math.random() * 90) * strength;
        state.vy += (-95 - Math.random() * 75) * strength;
        state.vr += (Math.random() > 0.5 ? 1 : -1) * (190 + Math.random() * 140) * strength;
        state.vLift += 3.8 * strength;
        if (withGlints) {
          const rect = img.getBoundingClientRect();
          spawnGlints(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5);
        }
        wake();
      }

      img.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        nudge(1.25, true);
      });

      img.addEventListener("pointerenter", () => {
        nudge(0.7, false);
      });

      layer.appendChild(img);
      return state;
    });

    function isStopped() {
      return (
        document.body.classList.contains("final-day") ||
        document.body.classList.contains("countdown-over")
      );
    }

    function render(now) {
      rafId = 0;
      if (isStopped()) {
        lastT = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - (lastT || now)) / 1000));
      lastT = now;

      const sy = window.scrollY || 0;
      const rawDelta = sy - lastScrollY;
      lastScrollY = sy;

      // Smooth scroll velocity for airy petal flutter
      scrollVel = scrollVel * Math.exp(-6.5 * dt) + rawDelta * 1.55;
      scrollVel = Math.max(-220, Math.min(220, scrollVel));

      const docH = Math.max(1, document.documentElement.scrollHeight - vh);
      const scrollNorm = Math.max(0, Math.min(1, sy / docH));
      const scrollRad = sy * 0.0026;
      let active = Math.abs(scrollVel) > 0.12 || glints.length > 0;

      // Update tap glints
      for (let g = glints.length - 1; g >= 0; g -= 1) {
        const gl = glints[g];
        gl.life += dt;
        if (gl.life >= gl.maxLife) {
          gl.el.remove();
          glints.splice(g, 1);
          continue;
        }
        gl.x += gl.vx * dt;
        gl.y += gl.vy * dt;
        gl.vy += 60 * dt;
        const p = gl.life / gl.maxLife;
        const sc = 1 - p * 0.65;
        gl.el.style.opacity = String((1 - p).toFixed(2));
        gl.el.style.transform = `translate3d(${gl.x.toFixed(1)}px, ${gl.y.toFixed(1)}px, 0) scale(${sc.toFixed(2)})`;
      }

      for (let i = 0; i < petals.length; i += 1) {
        const p = petals[i];
        const s = p.spec;

        // Scroll-driven organic glide, rotation & 3D curl
        const scrollDriftX = Math.sin(scrollRad * s.depth + p.phase) * s.swayX;
        const scrollDriftY = Math.sin(scrollNorm * Math.PI * 2 * s.depth + p.phase) * s.travelY;
        const scrollTilt = Math.sin(scrollRad * 1.15 + p.phase) * 18 + scrollVel * 0.16 * (i % 2 === 0 ? 1 : -1);

        // Apply breeze impulse from scrolling
        if (Math.abs(rawDelta) > 0.4) {
          const flutter = Math.max(-22, Math.min(22, rawDelta * 0.3));
          p.vy -= flutter * s.depth * 2.1;
          p.vx += Math.sin(p.phase + scrollRad) * Math.abs(flutter) * 1.6;
          p.vr += flutter * (i % 2 === 0 ? 1.8 : -1.8);
          p.vLift += Math.min(1.4, Math.abs(flutter) * 0.07);
        }

        // Spring-damper back to resting position
        const kSpring = 15;
        const damping = 4.6;
        p.vx += (-kSpring * p.ox - damping * p.vx) * dt;
        p.vy += (-kSpring * p.oy - damping * p.vy) * dt;
        p.vr += (-kSpring * p.or - damping * p.vr) * dt;
        p.vLift += (-20 * p.lift - 6.0 * p.vLift) * dt;

        p.ox += p.vx * dt;
        p.oy += p.vy * dt;
        p.or += p.vr * dt;
        p.lift = Math.max(0, Math.min(1, p.lift + p.vLift * dt));

        const isLifted = p.lift > 0.16;
        p.el.classList.toggle("is-lifted", isLifted);

        if (
          Math.abs(p.ox) > 0.08 || Math.abs(p.oy) > 0.08 || Math.abs(p.or) > 0.08 ||
          Math.abs(p.vx) > 0.15 || Math.abs(p.vy) > 0.15 || Math.abs(p.vr) > 0.15 ||
          p.lift > 0.01
        ) {
          active = true;
        }

        const baseX = s.rx * vw - p.w * 0.5;
        const baseY = s.ry * vh - p.w * 0.5;
        const x = baseX + scrollDriftX + p.ox;
        const y = baseY + scrollDriftY + p.oy;
        const rot = s.baseRot + scrollTilt + p.or;
        const tiltX = Math.max(-28, Math.min(28, scrollVel * 0.18 + p.vy * 0.09));
        const tiltY = Math.max(-22, Math.min(22, p.vx * 0.08));
        const sc = 1 + p.lift * 0.14;

        p.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) rotateX(${tiltX.toFixed(1)}deg) rotateY(${tiltY.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
      }

      if (active) {
        rafId = requestAnimationFrame(render);
      } else {
        lastT = 0;
      }
    }

    function wake() {
      if (isStopped()) return;
      if (!rafId) {
        rafId = requestAnimationFrame(render);
      }
    }

    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", () => {
      vw = window.innerWidth || 390;
      vh = window.innerHeight || 800;
      const mobileScale = vw < 600 ? 0.68 : 1;
      petals.forEach((p) => {
        p.w = Math.round(p.spec.size * mobileScale);
        p.el.style.width = `${p.w}px`;
      });
      wake();
    });

    wake();
  }

  // --------------------------------------------------------------------------
  // Bootstrap
  // --------------------------------------------------------------------------
  renderInvitation();
  FlowerCelebration.init();
  FireworksCelebration.init();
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
  initInteractivePetals();
})();
