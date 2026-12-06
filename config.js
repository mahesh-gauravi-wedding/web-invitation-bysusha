/**
 * ============================================================================
 *  WEDDING INVITATION CONFIGURATION — महेश व गौरवी शुभविवाह
 *  Edit the values below or open `index.html?customize=true` to customize live.
 * ============================================================================
 */
window.WEDDING_CONFIG = {
  // मंगलाचरण (Sacred Invocations)
  invocations: [
    "।। श्री गजानन प्रसन्न ।।",
    "।। श्री क्षेत्रपाळ प्रसन्न ।।",
    "।। श्री कुलदैवत प्रसन्न ।।",
    "।। श्री लक्ष्मीनारायण प्रसन्न ।।",
    "जय जय रघुवीर समर्थ"
  ],

  monogram: "म & गौ",
  sacredInvocation: "।। श्री गजानन प्रसन्न ।।",
  invitationHeading: "शुभविवाह निमंत्रण",
  headerSubtitle:
    "सप्रेम नमस्कार, वि.वि. आमचे येथे कै. आनंदीबाई नारायण चाळके यांचा नातू चि. महेश आणि चि.सौ.कां. गौरवी यांचा शुभविवाह आयोजित केला आहे.",

  // वर व वधू माहिती (Groom & Bride Details)
  groom: {
    fullName: "चि. महेश अनंत चाळके",
    firstName: "महेश",
    familyName: "चाळके परिवार",
    parentsLine:
      "श्री. अनंत नारायण चाळके, मु. तळघर (बेलघर), पो. तळेगाव, ता. तळा, जि. रायगड यांचा ज्येष्ठ पुत्र"
  },
  bride: {
    fullName: "चि.सौ.कां. गौरवी विलास वालकर",
    firstName: "गौरवी",
    familyName: "वालकर परिवार",
    parentsLine:
      "श्री. विलास आप्पा वालकर, मु.पो. भडे वालकरवाडी, ता. लांजा, जि. रत्नागिरी यांची द्वितीय कन्या"
  },

  // काव्यात्मक आमंत्रण (Poetic Verse)
  verseLines: [
    "सागराला साक्ष लाटांची, सूर्याला साक्ष किरणांची, पृथ्वीतलावर जोडी शोभे महेश-गौरवी यांची ।",
    "ईश्वराने गाठ बांधली सात जन्माची । पूर्व जन्माची चाळके-वालकर घराण्याची ।",
    "सहपरिवारासह येऊन शोभा वाढवावी मंडपाची । वधू-वरांस शुभाशीर्वाद द्यावे हीच विनंती."
  ],

  // मुख्य शुभमुहूर्त (Main Time Shown Large on Card & Countdown Target)
  mainEvent: {
    label: "शुभविवाह मुहूर्त • मिती मार्गशीर्ष ५, शके १९४८",
    dateDisplay: "शुक्रवार, दिनांक १८ डिसेंबर २०२६",
    timeDisplay: "१२:३६ दुपारी",
    timeSubDisplay: "12:36 PM IST",
    timezoneLabel: "भारतीय प्रमाणवेळ (IST)",
    isoDateTime: "2026-12-18T12:36:00+05:30",
    endIsoDateTime: "2026-12-18T15:00:00+05:30",
    forceCountdownEnded: false,
    calendarTitle: "महेश आणि गौरवी — शुभविवाह सोहळा (Mahesh & Gauravi Wedding)",
    calendarDescription:
      "चाळके व वालकर परिवारातर्फे चि. महेश आणि चि.सौ.कां. गौरवी यांच्या शुभविवाह सोहळ्यास सहपरिवार अगत्य येण्याचे आग्रहाचे निमंत्रण. स्थळ: अवधूत हॉल, दिवा (पूर्व), ठाणे."
  },

  // कार्यक्रमांचे वेळापत्रक व स्थळे (Ceremonies)
  ceremonies: [
    {
      id: "sakharpuda",
      badge: "सोहळा ०१",
      photo: "rings.jpg",
      name: "साखरपुडा",
      subtitle: "अंगठी समारंभ व मंगल वाङ्निश्चय",
      eventDate: "बुधवार, दिनांक १६-१२-२०२६",
      eventTime: "शुभमुहूर्तानुसार (हळदी समारंभापूर्वी)",
      isoStart: "2026-12-16T17:00:00+05:30",
      isoEnd: "2026-12-16T19:00:00+05:30",
      attire: "उत्सवी पारंपरिक पोशाख",
      venueLine: "02 Om Sai Apartment, Sujata Hotel, Mumbra Colony, Diva East.",
      description:
        "सात जन्माच्या मंगल नात्याची गोड सुरुवात — कुटुंबीयांच्या साक्षीने साखरपुडा व अंगठी समारंभ."
    },
    {
      id: "haladi",
      badge: "सोहळा ०२",
      photo: "haladi.jpg",
      photos: ["haladi.jpg", "haladi-2.avif"],
      slideIntervalMs: 2500,
      hideControls: true,
      name: "हळदी समारंभ",
      subtitle: "मंगलमय हळदी व वराचा पत्ता",
      eventDate: "गुरुवार, दिनांक १७-१२-२०२६",
      eventTime: "दुपारी ३.०० वाजता (03:00 PM)",
      isoStart: "2026-12-17T15:00:00+05:30",
      isoEnd: "2026-12-17T18:00:00+05:30",
      attire: "पिवळा व पारंपरिक पोशाख",
      venueLine:
        "खोली नं. ६०१, सिद्धिविनायक अपार्टमेंट, शिवसेना - पोलीस चौकी जवळ, दिवा-दातिवली रोड, दिवा (पूर्व), ठाणे.",
      mapUrl:
        "https://maps.app.goo.gl/pJfbJzX2dFVGexvQA",
      description:
        "मंगल गाणी, सनई-चौघड्यांच्या निनादात आणि आप्तेष्टांच्या आशीर्वादात संपन्न होणारा हळदी समारंभ."
    },
    {
      id: "wedding",
      badge: "मुख्य सोहळा ०३",
      photo: "grihapravesh.jpg",
      photos: ["grihapravesh.jpg", "wedding-couple-hands.jpg"],
      slideIntervalMs: 2500,
      hideControls: true,
      name: "शुभविवाह सोहळा",
      subtitle: "मिती मार्गशीर्ष ५, शके १९४८ • शुभमुहूर्त",
      eventDate: "शुक्रवार, दिनांक १८-१२-२०२६",
      eventTime: "दुपारी १२ वा. ३६ मि. (12:36 PM)",
      isoStart: "2026-12-18T12:36:00+05:30",
      isoEnd: "2026-12-18T15:00:00+05:30",
      attire: "पारंपरिक विवाह वेशभूषा",
      featured: true,
      venueLine:
        "अवधूत हॉल, ग्लोबल हायस्कूल जवळ, समीर आगासन रोड, दिवा (पूर्व), ठाणे.",
      mapUrl:
        "https://maps.google.com/?q=Avadhoot+Hall+Near+Global+High+School+Sameer+Agasan+Road+Diva+East+Thane",
      description:
        "अंतरपाट, मंगलाष्टके आणि सप्तपदीचा मंगल सोहळा. वधू-वरांस शुभाशीर्वाद देण्यासाठी सहपरिवार उपस्थित राहावे."
    },
    {
      id: "satyanarayan",
      badge: "सोहळा ०४",
      photo: "puja.jpg",
      name: "सत्यनारायणाची पूजा",
      subtitle: "गावी घरची मंगल पूजा व प्रसाद",
      eventDate: "मंगळवार, दिनांक २२-१२-२०२६",
      eventTime: "सकाळी १०.०० वाजता पुढे (संपूर्ण दिवस)",
      isoStart: "2026-12-22T10:00:00+05:30",
      isoEnd: "2026-12-22T14:00:00+05:30",
      attire: "पारंपरिक पोशाख",
      venueLine: "मु. बेलघर, पो. तळेगाव, ता. तळा, जि. रायगड.",
      mapUrl: "https://maps.google.com/?q=Belghar+Talegaon+Tala+Raigad+Maharashtra",
      description:
        "नवदाम्पत्याच्या सुख-समृद्धीसाठी श्री सत्यनारायणाची महापूजा व तीर्थप्रसाद."
    }
  ],

  // स्वागत व शुभाशीर्वाद / स्नेहभोजन वेळ (Welcome & Reception Times)
  hospitality: {
    sectionTitle: "स्वागत व शुभाशीर्वाद वेळ",
    welcome: {
      tag: "स्वागत वेळ (Welcome)",
      title: "वर-वधू स्वागत व अक्षता पूर्व तयारी",
      eventDate: "शुक्रवार, १८ डिसेंबर २०२६",
      eventTime: "सकाळी ११:३० वा. पासून",
      detail:
        "अवधूत हॉल, दिवा (पूर्व) येथे पाहुण्यांचे स्नेहपूर्वक स्वागत, अल्पोपहार आणि वरातीचे आगमन."
    },
    reception: {
      tag: "शुभाशीर्वाद व स्नेहभोजन (Reception)",
      title: "शुभाशीर्वाद सोहळा व प्रीतीभोजन",
      eventDate: "शुक्रवार, १८ डिसेंबर २०२६",
      eventTime: "दुपारी १:०० वा. पासून",
      isoStart: "2026-12-18T13:00:00+05:30",
      isoEnd: "2026-12-18T16:00:00+05:30",
      detail:
        "शुभविवाहानंतर नवदाम्पत्यास शुभाशीर्वाद, स्नेहभोजन व छायाचित्रण समारंभ — अवधूत हॉल, दिवा (पूर्व), ठाणे."
    }
  },

  // परिवार, स्नेहांकित, नातेवाईक व निमंत्रक
  extendedFamily: {
    snehaankit: [
      "श्री. अनंत नारायण चाळके",
      "सौ. अनिता अनंत चाळके",
      "श्री. देवेंद्र नारायण चाळके",
      "गं.भा. रुक्मिणी विठ्ठल सुर्वे (आजी)"
    ],
    snehaankitNote: "वरील विनंतीस मान देऊन अगत्य येण्याची कृपा करावी.",
    relatives: [
      "श्री./सौ. विठाबाई बळीराम भोसले (आत्या)",
      "श्री./सौ. शैला जनार्दन आंबार्ले (आत्या)",
      "श्री./सौ. लता सूर्यकांत शेलार (आत्या)",
      "श्री./सौ. मालती गणेश राऊत (आत्या)",
      "श्री./सौ. सुनीता सुरेश सुर्वे (मामा-मामी)",
      "श्री./सौ. कुंदा दिलीप अधिकारी (आत्या)",
      "कै. वैशाली विलास राऊत (आत्या)",
      "कु. विशाल विलास राऊत"
    ],
    samastParivar:
      "चाळके, आंबार्ले, अधिकारी, राऊत, शेलार, खराडे, भोसले, सुर्वे, कदम, शिंदे, सावंत, गोळे, महाडीक, जाधव, दामगुडे, ओमले, सकपाळ, साळुंखे, जोंधळे, दाभेकर, वाडकर, पारावे, म्हात्रे, मोडके, धाडवे, सणस, शेडगे, पवार, झुमारे, मालुसरे, टिकोणे परिवार आणि आप्तेष्ट.",
    nimantrak:
      "अल्पेश चाळके, यश चाळके, विजय आंबार्ले, सिद्धेश शेलार, अथर्व अधिकारी, ओमकार चाळके, मुकेश चाळके, सिद्धेश चाळके, अजय सावंत, पप्पू चाळके, सर्वेश चाळके, रामू चाळके",
    vyavasthapak: [
      "ग्रामस्थ मंडळ, तळघर व मुंबई मंडळ",
      "ग्रामस्थ तळघर महिला मंडळ",
      "के.सी.सी. बॉईज बेलघर, तळघर"
    ],
    balgopalTitle: "आमच्या दादाच्या, मामाच्या लग्नाला यायचं हं...!",
    balgopal:
      "अल्पिता, अक्षता, मानसी, सक्षम, सिद्धी, आयुष, आशुतोष, प्राप्ती, श्रेया, रिधीमा, कीर्तेश, शनया, आनया, जीतू, तीर्था, सोनाली, स्वप्नाली"
  },

  // मुख्य विवाह स्थळ व Google Map Location
  venue: {
    name: "अवधूत हॉल (Avadhoot Hall)",
    addressLine1: "ग्लोबल हायस्कूल जवळ, समीर आगासन रोड,",
    addressLine2: "दिवा (पूर्व), ठाणे, महाराष्ट्र",
    landmark:
      "हळदी स्थळ: खोली नं. ६०१, सिद्धिविनायक अपार्टमेंट, दिवा-दातिवली रोड, दिवा (पूर्व), ठाणे • सत्यनारायण पूजा: मु. बेलघर, ता. तळा, जि. रायगड",
    googleMapsUrl:
      "https://maps.google.com/?q=Avadhoot+Hall+Near+Global+High+School+Sameer+Agasan+Road+Diva+East+Thane",
    googleMapsEmbedUrl:
      "https://www.google.com/maps?q=Avadhoot+Hall+Diva+East+Thane&output=embed",
    otherLocations: [
      {
        label: "हळदी समारंभ (दिवा पूर्व)",
        address: "खोली नं. ६०१, सिद्धिविनायक अपार्टमेंट, शिवसेना - पोलीस चौकी जवळ, दिवा-दातिवली रोड, दिवा (पूर्व), ठाणे",
        mapUrl:
          "https://maps.app.goo.gl/pJfbJzX2dFVGexvQA"
      },
      {
        label: "सत्यनारायणाची पूजा (रायगड)",
        address: "मु. बेलघर, पो. तळेगाव, ता. तळा, जि. रायगड",
        mapUrl:
          "https://maps.google.com/?q=Belghar+Talegaon+Tala+Raigad+Maharashtra"
      }
    ]
  },

  // आभार व सस्नेह निरोप (Thank You Note & Message)
  thankYou: {
    noteTitle: "मनःपूर्वक आभार व सस्नेह विनंती",
    message:
      "सहपरिवारासह येऊन शोभा वाढवावी मंडपाची, वधू-वरांस शुभाशीर्वाद द्यावे हीच नम्र विनंती. आपल्या स्नेहपूर्ण उपस्थितीने आणि शुभाशीर्वादाने चि. महेश व चि.सौ.कां. गौरवी यांचा हा मंगल सोहळा अधिकच अविस्मरणीय होईल!",
    signature: "आपले नम्र,\nसमस्त चाळके व वालकर परिवार\nआणि आप्तेष्ट"
  },

  // छायाचित्रे व पार्श्वसंगीत (Photos & Music)
  media: {
    musicUrl: "music.mp3",
    musicTitle: "सर सुखाची ही श्रावणी",
    // लग्नाला १ दिवस उरल्यास व त्यानंतरही (<= 1 day left & after countdown)
    finalDayMusicUrl: "mangalashtaka.mp3",
    finalDayMusicTitle: "मंगलाष्टके • Mangalashtaka",
    // प्री-वेडिंग सेक्शनसाठी दुसरे गाणे (Place your second song as `prewedding-music.mp3`)
    preWeddingMusicUrl: "prewedding-music.mp3",
    preWeddingMusicTitle: "अल्फाज (Alfaaz)",
    heroPhoto: "couple-hero.png",
    heroCaption: "महेश आणि गौरवी • शुभविवाह",
    galleryPhotos: [
      {
        src: "couple-hero.png",
        caption: "वर-वधू • चि. महेश आणि चि.सौ.कां. गौरवी",
        isPortraitCutout: true
      },
      {
        src: "rings.jpg",
        caption: "साखरपुडा — १६ डिसेंबर २०२६"
      },
      {
        src: "haladi.jpg",
        caption: "हळदी समारंभ — १७ डिसेंबर २०२६"
      },
      {
        src: "grihapravesh.jpg",
        caption: "शुभविवाह व मंगलमय नवीन प्रवास — १८ डिसेंबर २०२६"
      },
      {
        src: "puja.jpg",
        caption: "सत्यनारायणाची महापूजा — २२ डिसेंबर २०२६"
      }
    ],
    // प्री-वेडिंग शूट छायाचित्रे — Replace the photo paths in this single list anytime
    preWeddingPhotos: [
      { src: "prewedding-1.jpg", alt: "Pre-Wedding Photo 1" },
      { src: "prewedding-2.jpg", alt: "Pre-Wedding Photo 2" },
      { src: "prewedding-3.jpg", alt: "Pre-Wedding Photo 3" },
      { src: "prewedding-4.jpg", alt: "Pre-Wedding Photo 4" },
      { src: "prewedding-5.jpg", alt: "Pre-Wedding Photo 5" },
      { src: "prewedding-6.jpg", alt: "Pre-Wedding Photo 6" },
      { src: "prewedding-7.jpg", alt: "Pre-Wedding Photo 7" }
    ]
  }
};
