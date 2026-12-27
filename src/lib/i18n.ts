import { AppLanguage } from "@/types/game";

export interface DistrictOption {
  id: string;
  bn: string;
  en: string;
  hi: string;
}

export const DISTRICT_OPTIONS: DistrictOption[] = [
  { id: "kolkata", bn: "কলকাতা", en: "Kolkata", hi: "कोलकाता" },
  { id: "howrah", bn: "হাওড়া", en: "Howrah", hi: "हावड़ा" },
  { id: "north24", bn: "উত্তর ২৪ পরগনা", en: "North 24 Parganas", hi: "उत्तर 24 परगना" },
  { id: "south24", bn: "দক্ষিণ ২৪ পরগনা", en: "South 24 Parganas", hi: "दक्षिण 24 परगना" },
  { id: "hooghly", bn: "হুগলি", en: "Hooghly", hi: "हुगली" },
  { id: "bardhaman", bn: "পূর্ব বর্ধমান", en: "Purba Bardhaman", hi: "पूर्व बर्धमान" },
  { id: "darjeeling", bn: "দার্জিলিং", en: "Darjeeling", hi: "दार्जिलिंग" },
  { id: "nadia", bn: "নদিয়া", en: "Nadia", hi: "नदिया" },
  { id: "murshidabad", bn: "মুর্শিদাবাদ", en: "Murshidabad", hi: "मुर्शिदाबाद" },
  { id: "medinipur", bn: "পশ্চিম মেদিনীপুর", en: "Paschim Medinipur", hi: "पश्चिम मेदिनीपुर" },
  { id: "birbhum", bn: "বীরভূম", en: "Birbhum", hi: "बीरभूम" },
  { id: "siliguri", bn: "শিলিগুড়ি / জলপাইগুড়ি", en: "Siliguri / Jalpaiguri", hi: "सिलीगुड़ी / जलपाईगुड़ी" },
  { id: "malda", bn: "মালদা", en: "Malda", hi: "मालदा" },
  { id: "bankura", bn: "বাঁকুড়া", en: "Bankura", hi: "बाँकुड़ा" },
  { id: "purulia", bn: "পুরুলিয়া", en: "Purulia", hi: "पुरुलिया" },
  { id: "custom", bn: "অন্যান্য / টিম নাম", en: "Other / Custom Team", hi: "अन्य / कस्टम टीम" },
];

export interface TranslationBundle {
  brandTitle: string;
  brandSubtitle: string;
  liveBroadcastTag: string;
  seasonBadge: string;
  soundOn: string;
  soundMuted: string;
  syncFirebase: string;
  syncLocal: string;
  heroHeadline: string;
  heroSubheadline: string;
  allLanguagesNote: string;
  hostPortalTitle: string;
  hostPortalDesc: string;
  hostNameLabel: string;
  hostNamePlaceholder: string;
  seasonNameLabel: string;
  seasonNamePlaceholder: string;
  createRoomBtn: string;
  creatingRoom: string;
  orRejoinHost: string;
  rejoinRoomCodePlaceholder: string;
  rejoinHostBtn: string;
  participantPortalTitle: string;
  participantPortalDesc: string;
  roomCodeLabel: string;
  roomCodePlaceholder: string;
  contestantNameLabel: string;
  contestantNamePlaceholder: string;
  districtLabel: string;
  customDistrictPlaceholder: string;
  avatarLabel: string;
  joinStageBtn: string;
  joiningStage: string;
  maxPlayersTag: string;
  viewerPortalTitle: string;
  viewerPortalDesc: string;
  viewerJoinBtn: string;
  roundsShowcaseTitle: string;
  rounds: {
    id: number;
    name: string;
    shortDesc: string;
    pointsTag: string;
  }[];
  lobby: {
    studioStageTitle: string;
    roomCodeTitle: string;
    copyCode: string;
    copied: string;
    copyInvite: string;
    inviteCopied: string;
    playersSeated: string;
    waitingSeat: string;
    seatLabel: string;
    youBadge: string;
    hostBadge: string;
    viewerBadge: string;
    copyViewerLink: string;
    viewerLinkCopied: string;
    viewerModeNote: string;
    botBadge: string;
    addTestContestant: string;
    removeContestant: string;
    showScoreboard: string;
    hideScoreboard: string;
    previewQuestions: string;
    startTournament: string;
    needAtLeastOnePlayer: string;
    waitingForHost: string;
    testBuzzerSound: string;
    leaveRoom: string;
    backToLanding: string;
    scoreboardTitle: string;
    rank: string;
    contestant: string;
    district: string;
    podium: string;
    points: string;
    streak: string;
    questionBankTitle: string;
    questionBankDesc: string;
    podiumTiers: {
      gold: string;
      silver: string;
      bronze: string;
      general: string;
      unassigned: string;
    };
    round1BannerTitle: string;
    round1BannerDesc: string;
    returnToLobby: string;
  };
  errors: {
    enterHostName: string;
    enterValidCode: string;
    roomNotFound: string;
    roomFull: string;
    enterContestantName: string;
    enterDistrict: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, TranslationBundle> = {
  bn: {
    brandTitle: "দাদাগিরি আনলিমিটেড",
    brandSubtitle: "সিজন অনলাইন • লাইভ স্টুডিও",
    liveBroadcastTag: "লাইভ ব্রডকাস্ট",
    seasonBadge: "৫-রাউন্ড চ্যাম্পিয়নশিপ",
    soundOn: "সাউন্ড চালু",
    soundMuted: "মিউট",
    syncFirebase: "ফায়ারবেস ক্লাউড লাইভ",
    syncLocal: "লোকাল স্টুডিও ডেমো",
    heroHeadline: "বাংলার সবচেয়ে বড় কুইজ মঞ্চে স্বাগতম",
    heroSubheadline:
      "৬টি জেলার প্রতিযোগী, ৫টি উত্তেজনাপূর্ণ রাউন্ড, লাইভ বাজার, প্রোগ্রেসিভ ক্লু এবং রিয়েল-টাইম ৩ডি পোডিয়াম—সবই বাংলা, ইংরেজি বা হিন্দিতে!",
    allLanguagesNote: "প্রশ্ন ও উত্তর বাংলা, ইংরেজি, হিন্দি—যেকোনো ভাষায় তৈরি করা যাবে",
    hostPortalTitle: "হোস্ট / প্রশ্নকর্তা পোর্টাল",
    hostPortalDesc: "নতুন টুর্নামেন্ট রুম তৈরি করুন, ৬-অক্ষরের কোড শেয়ার করুন এবং লাইভ স্টুডিও পরিচালনা করুন।",
    hostNameLabel: "হোস্টের নাম",
    hostNamePlaceholder: "যেমন: সৌরভ / দাদা",
    seasonNameLabel: "টুর্নামেন্ট / সিজনের নাম",
    seasonNamePlaceholder: "দাদাগিরি আনলিমিটেড — মেগা সিজন",
    createRoomBtn: "নতুন স্টুডিও রুম তৈরি করুন",
    creatingRoom: "স্টুডিও তৈরি হচ্ছে...",
    orRejoinHost: "অথবা আগের রুমে হোস্ট হিসেবে ফিরুন",
    rejoinRoomCodePlaceholder: "৬-অক্ষরের রুম কোড",
    rejoinHostBtn: "হোস্ট ড্যাশবোর্ডে ফিরুন",
    participantPortalTitle: "প্রতিযোগী পোর্টাল",
    participantPortalDesc: "রুম কোড, নিজের নাম, জেলার ট্যাগ ও অ্যাভাটার বেছে নিয়ে মঞ্চের পোডিয়ামে আসন নিন।",
    roomCodeLabel: "৬-অক্ষরের রুম কোড",
    roomCodePlaceholder: "যেমন: DADA26",
    contestantNameLabel: "প্রতিযোগীর নাম",
    contestantNamePlaceholder: "আপনার নাম লিখুন",
    districtLabel: "জেলা / টিম ট্যাগ",
    customDistrictPlaceholder: "আপনার জেলা বা টিমের নাম লিখুন",
    avatarLabel: "স্টুডিও অ্যাভাটার বেছে নিন",
    joinStageBtn: "ভার্চুয়াল মঞ্চে যোগ দিন",
    joiningStage: "মঞ্চে প্রবেশ হচ্ছে...",
    maxPlayersTag: "সর্বোচ্চ ৬ জন প্রতিযোগী",
    viewerPortalTitle: "স্ক্রিন ভিউয়ার / বিগ স্ক্রিন পোর্টাল",
    viewerPortalDesc: "শুধুমাত্র দেখার জন্য (টিভি বা প্রজেক্টর) — উত্তর দেওয়া যাবে না, তবে হোস্টের স্ক্রিন ও প্রতিযোগীদের উত্তর সব দেখা যাবে।",
    viewerJoinBtn: "স্ক্রিন ভিউয়ার হিসেবে খুলুন",
    roundsShowcaseTitle: "টুর্নামেন্টের ৫টি রোমাঞ্চকর রাউন্ড",
    rounds: [
      {
        id: 1,
        name: "রাউন্ড ১: সিলেকশন রাউন্ড",
        shortDesc: "৩টি ২-অপশন প্রশ্ন • দ্রুততম নির্ভুল উত্তরে গোল্ড, সিলভার ও ব্রোঞ্জ পোডিয়াম",
        pointsTag: "+২০ / +১৫ / +১০ বোনাস",
      },
      {
        id: 2,
        name: "রাউন্ড ২: টস রাউন্ড",
        shortDesc: "৬টি ধাপে ক্লু উন্মোচন • যত দ্রুত সঠিক উত্তর লক করবেন তত বেশি পয়েন্ট",
        pointsTag: "+৬ থেকে +১ পয়েন্ট",
      },
      {
        id: 3,
        name: "রাউন্ড ৩: পাওয়ার প্লে",
        shortDesc: "৬০ সেকেন্ডের মাল্টিমিডিয়া রাউন্ড • ০/২/৩/৪ অপশন ও ২x চ্যালেঞ্জ রুল",
        pointsTag: "±১২ পর্যন্ত (২x = ±২৪)",
      },
      {
        id: 4,
        name: "রাউন্ড ৪: গুগলি রাউন্ড",
        shortDesc: "প্রত্যেক প্রতিযোগীর জন্য আলাদা মজার ধাঁধা ও বুদ্ধির লড়াই",
        pointsTag: "+২০ / -১০ পয়েন্ট",
      },
      {
        id: 5,
        name: "রাউন্ড ৫: ডেথ ওভার ধামাকা",
        shortDesc: "১৫টি ২-অপশন র‍্যাপিড-ফায়ার বাজার প্রশ্ন • টানা ৩ সঠিক উত্তরে হ্যাট-ট্রিক বোনাস!",
        pointsTag: "+৫ / -৫ +১০ হ্যাট-ট্রিক",
      },
    ],
    lobby: {
      studioStageTitle: "ভার্চুয়াল স্টুডিও মঞ্চ ও পোডিয়াম লবি",
      roomCodeTitle: "রুম কোড",
      copyCode: "কোড কপি",
      copied: "কপি হয়েছে!",
      copyInvite: "আমন্ত্রণ লিঙ্ক কপি",
      inviteCopied: "লিঙ্ক কপি হয়েছে!",
      playersSeated: "মঞ্চে উপস্থিত",
      waitingSeat: "প্রতিযোগীর অপেক্ষায়...",
      seatLabel: "পোডিয়াম",
      youBadge: "আপনি",
      hostBadge: "হোস্ট ভিউ",
      viewerBadge: "স্ক্রিন ভিউয়ার",
      copyViewerLink: "ভিউয়ার লিঙ্ক কপি",
      viewerLinkCopied: "ভিউয়ার লিঙ্ক কপি হয়েছে!",
      viewerModeNote: "স্ক্রিন ভিউয়ার মোড — আপনি প্রশ্ন ও প্রতিযোগীদের উত্তর দেখতে পাচ্ছেন (শুধু দর্শন)",
      botBadge: "ডেমো",
      addTestContestant: "টেস্ট প্রতিযোগী যোগ করুন",
      removeContestant: "সরান",
      showScoreboard: "লাইভ স্কোরবোর্ড দেখুন",
      hideScoreboard: "স্কোরবোর্ড বন্ধ করুন",
      previewQuestions: "স্টার্টার প্রশ্ন প্যাক দেখুন",
      startTournament: "টুর্নামেন্ট শুরু করুন (রাউন্ড ১)",
      needAtLeastOnePlayer: "শুরু করতে অন্তত ১ জন প্রতিযোগী প্রয়োজন",
      waitingForHost: "হোস্ট শো শুরু করার জন্য অপেক্ষা করা হচ্ছে...",
      testBuzzerSound: "বাজার সাউন্ড টেস্ট",
      leaveRoom: "রুম ত্যাগ করুন",
      backToLanding: "হোম পেজে ফিরুন",
      scoreboardTitle: "দাদাগিরি লাইভ চ্যাম্পিয়নশিপ স্কোরবোর্ড",
      rank: "ক্রম",
      contestant: "প্রতিযোগী",
      district: "জেলা",
      podium: "পোডিয়াম",
      points: "পয়েন্ট",
      streak: "স্ট্রিক",
      questionBankTitle: "স্টার্টার টুর্নামেন্ট প্রশ্ন প্যাক (৫ রাউন্ড)",
      questionBankDesc: "বাংলা, ইংরেজি ও হিন্দি প্রশ্নের নমুনা সংরক্ষিত আছে — পরবর্তী ধাপে সম্পূর্ণ প্রশ্ন এডিটর ও লাইভ গেমপ্লে চালু হবে।",
      podiumTiers: {
        gold: "গোল্ড পোডিয়াম",
        silver: "সিলভার পোডিয়াম",
        bronze: "ব্রোঞ্জ পোডিয়াম",
        general: "জেনারেল পোডিয়াম",
        unassigned: "যোগ্যতা নির্ণয় বাকি",
      },
      round1BannerTitle: "রাউন্ড ১: সিলেকশন রাউন্ড প্রস্তুত!",
      round1BannerDesc: "লবি সংযোগ ও ৬-পোডিয়াম মঞ্চ সক্রিয় হয়েছে। পরবর্তী ধাপে রাউন্ড ১–৫ এর পূর্ণ লাইভ গেমপ্লে যুক্ত করা হবে।",
      returnToLobby: "লবিতে ফিরে যান",
    },
    errors: {
      enterHostName: "অনুগ্রহ করে হোস্টের নাম লিখুন।",
      enterValidCode: "অনুগ্রহ করে সঠিক ৬-অক্ষরের রুম কোড দিন।",
      roomNotFound: "এই কোডের কোনো রুম পাওয়া যায়নি। অনুগ্রহ করে কোডটি যাচাই করুন।",
      roomFull: "এই স্টুডিও রুমটি পূর্ণ (সর্বোচ্চ ৬ জন প্রতিযোগী ইতিমধ্যে যুক্ত হয়েছেন)।",
      enterContestantName: "অনুগ্রহ করে প্রতিযোগীর নাম লিখুন।",
      enterDistrict: "অনুগ্রহ করে আপনার জেলা বা টিমের নাম লিখুন।",
    },
  },
  en: {
    brandTitle: "DADAGIRI Unlimited",
    brandSubtitle: "Season Online • Live Studio",
    liveBroadcastTag: "LIVE BROADCAST",
    seasonBadge: "5-ROUND CHAMPIONSHIP",
    soundOn: "Sound On",
    soundMuted: "Muted",
    syncFirebase: "Firebase Cloud Live",
    syncLocal: "Local Studio Demo",
    heroHeadline: "Step Into The Grand Quiz Arena",
    heroSubheadline:
      "6 district contenders, 5 iconic rounds, real-time buzzer shockwaves, progressive clue deduction, and rising 3D podiums — playable in Bengali, English, or Hindi.",
    allLanguagesNote: "Questions & answers support Bengali, English, Hindi, or any script",
    hostPortalTitle: "Host / Question Master Portal",
    hostPortalDesc: "Launch a new Season Room, generate a 6-character invite code, and control the live broadcast stage.",
    hostNameLabel: "Host Name",
    hostNamePlaceholder: "e.g., Sourav / Dada",
    seasonNameLabel: "Season / Tournament Title",
    seasonNamePlaceholder: "Dadagiri Unlimited — Mega Season",
    createRoomBtn: "Create Tournament Room",
    creatingRoom: "Creating Studio...",
    orRejoinHost: "Or rejoin an existing room as Host",
    rejoinRoomCodePlaceholder: "6-char Room Code",
    rejoinHostBtn: "Open Host Stage",
    participantPortalTitle: "Participant (Contestant) Portal",
    participantPortalDesc: "Enter your Room Code, Contestant Name, District tag, and Avatar to claim one of 6 studio podiums.",
    roomCodeLabel: "6-Character Room Code",
    roomCodePlaceholder: "e.g., DADA26",
    contestantNameLabel: "Contestant Name",
    contestantNamePlaceholder: "Enter your full name",
    districtLabel: "District / Team Tag",
    customDistrictPlaceholder: "Enter custom district or team name",
    avatarLabel: "Choose Studio Avatar",
    joinStageBtn: "Enter Virtual Studio Stage",
    joiningStage: "Entering Stage...",
    maxPlayersTag: "Max 6 Contestants",
    viewerPortalTitle: "Screen Viewer / Big Screen Portal",
    viewerPortalDesc: "Spectator & TV Display mode — cannot buzz or answer, but shows all Host prompts and contestants' answers live.",
    viewerJoinBtn: "Open Screen Viewer",
    roundsShowcaseTitle: "The 5-Round Championship Format",
    rounds: [
      {
        id: 1,
        name: "Round 1: Selection Round",
        shortDesc: "3 simultaneous 2-option MCQs • Fastest accuracy claims Gold, Silver & Bronze podiums",
        pointsTag: "+20 / +15 / +10 Starter",
      },
      {
        id: 2,
        name: "Round 2: Toss Round",
        shortDesc: "6 sequential clues • Lock your written guess early for maximum deduction points",
        pointsTag: "+6 down to +1 pts",
      },
      {
        id: 3,
        name: "Round 3: Power Play",
        shortDesc: "60-second multimedia turn • Dynamic 0/2/3/4 option tiers + 2x Challenge stakes",
        pointsTag: "Up to ±12 (2x = ±24)",
      },
      {
        id: 4,
        name: "Round 4: Googly Round",
        shortDesc: "Unique lateral-thinking riddle per contestant with individual countdown",
        pointsTag: "+20 / -10 pts",
      },
      {
        id: 5,
        name: "Round 5: Death Over Dhamaka",
        shortDesc: "15 rapid-fire 2-option buzzer questions • 3 consecutive hits trigger Hat-Trick bonus!",
        pointsTag: "+5 / -5 +10 Hat-Trick",
      },
    ],
    lobby: {
      studioStageTitle: "Virtual Studio Stage & Podium Lobby",
      roomCodeTitle: "Room Code",
      copyCode: "Copy Code",
      copied: "Copied!",
      copyInvite: "Copy Invite Link",
      inviteCopied: "Invite Copied!",
      playersSeated: "Seated on Stage",
      waitingSeat: "Awaiting Contestant...",
      seatLabel: "Podium",
      youBadge: "YOU",
      hostBadge: "HOST VIEW",
      viewerBadge: "SCREEN VIEWER",
      copyViewerLink: "Copy Viewer Link",
      viewerLinkCopied: "Viewer Link Copied!",
      viewerModeNote: "Screen Viewer Mode — Live display of questions & contestant answers (view-only)",
      botBadge: "DEMO",
      addTestContestant: "Add Test Contestant",
      removeContestant: "Remove",
      showScoreboard: "Show Live Scoreboard",
      hideScoreboard: "Close Scoreboard",
      previewQuestions: "Preview Starter Pack",
      startTournament: "Start Tournament (Round 1)",
      needAtLeastOnePlayer: "Seat at least 1 contestant to begin",
      waitingForHost: "Waiting for the Host to start the broadcast...",
      testBuzzerSound: "Test Buzzer SFX",
      leaveRoom: "Leave Room",
      backToLanding: "Back to Home",
      scoreboardTitle: "DADAGIRI Live Championship Scoreboard",
      rank: "Rank",
      contestant: "Contestant",
      district: "District",
      podium: "Podium",
      points: "Points",
      streak: "Streak",
      questionBankTitle: "Starter Tournament Pack (5 Rounds)",
      questionBankDesc: "Preloaded sample pack across all 5 rounds. Full Question Builder & Live Round Controls connect in the next stage.",
      podiumTiers: {
        gold: "Gold Podium",
        silver: "Silver Podium",
        bronze: "Bronze Podium",
        general: "General Podium",
        unassigned: "Qualifier Pending",
      },
      round1BannerTitle: "Round 1: Selection Round Ready!",
      round1BannerDesc: "The 6-podium lobby and real-time sync foundation are active. Full Round 1–5 live gameplay modules build on this state.",
      returnToLobby: "Return to Stage Lobby",
    },
    errors: {
      enterHostName: "Please enter a Host name.",
      enterValidCode: "Please enter a valid 6-character Room Code.",
      roomNotFound: "Room not found. Double-check the 6-character Room Code.",
      roomFull: "This studio room is full (maximum 6 contestants already seated).",
      enterContestantName: "Please enter your Contestant name.",
      enterDistrict: "Please select or enter your District / Team tag.",
    },
  },
  hi: {
    brandTitle: "दादागिरी अनलिमिटेड",
    brandSubtitle: "सीज़न ऑनलाइन • लाइव स्टूडियो",
    liveBroadcastTag: "लाइव प्रसारण",
    seasonBadge: "5-राउंड चैंपियनशिप",
    soundOn: "साउंड चालू",
    soundMuted: "म्यूट",
    syncFirebase: "फायरबेस क्लाउड लाइव",
    syncLocal: "लोकल स्टूडियो डेमो",
    heroHeadline: "सबसे बड़े क्विज़ महामुकाबले में आपका स्वागत है",
    heroSubheadline:
      "6 जिलों के प्रतियोगी, 5 रोमांचक राउंड, लाइव बज़र शॉकवेव, प्रोग्रेसिव क्लू और 3D पोडियम—बंगाली, हिंदी या अंग्रेज़ी में खेलें!",
    allLanguagesNote: "प्रश्न और उत्तर बंगाली, हिंदी, अंग्रेज़ी—किसी भी भाषा में बनाए जा सकते हैं",
    hostPortalTitle: "होस्ट / प्रश्नकर्ता पोर्टल",
    hostPortalDesc: "नया टूर्नामेंट रूम बनाएं, 6-अक्षर का कोड शेयर करें और लाइव स्टूडियो स्टेज का संचालन करें।",
    hostNameLabel: "होस्ट का नाम",
    hostNamePlaceholder: "जैसे: सौरव / दादा",
    seasonNameLabel: "सीज़न / टूर्नामेंट का नाम",
    seasonNamePlaceholder: "दादागिरी अनलिमिटेड — मेगा सीज़न",
    createRoomBtn: "नया स्टूडियो रूम बनाएं",
    creatingRoom: "स्टूडियो बन रहा है...",
    orRejoinHost: "या पुराने रूम में होस्ट के रूप में लौटें",
    rejoinRoomCodePlaceholder: "6-अक्षर का रूम कोड",
    rejoinHostBtn: "होस्ट स्टेज खोलें",
    participantPortalTitle: "प्रतियोगी पोर्टल",
    participantPortalDesc: "रूम कोड, अपना नाम, जिला टैग और अवतार चुनकर 6 स्टूडियो पोडियम में स्थान पाएं।",
    roomCodeLabel: "6-अक्षर का रूम कोड",
    roomCodePlaceholder: "जैसे: DADA26",
    contestantNameLabel: "प्रतियोगी का नाम",
    contestantNamePlaceholder: "अपना नाम दर्ज करें",
    districtLabel: "जिला / टीम टैग",
    customDistrictPlaceholder: "अपना जिला या टीम नाम लिखें",
    avatarLabel: "स्टूडियो अवतार चुनें",
    joinStageBtn: "वर्चुअल स्टूडियो स्टेज पर आएं",
    joiningStage: "प्रवेश हो रहा है...",
    maxPlayersTag: "अधिकतम 6 प्रतियोगी",
    viewerPortalTitle: "स्क्रीन व्यूअर / बिग स्क्रीन पोर्टल",
    viewerPortalDesc: "टीवी/प्रोजेक्टर डिस्प्ले मोड — उत्तर नहीं दे सकते, लेकिन होस्ट स्क्रीन और प्रतियोगियों के सभी उत्तर लाइव दिखेंगे।",
    viewerJoinBtn: "स्क्रीन व्यूअर खोलें",
    roundsShowcaseTitle: "टूर्नामेंट के 5 रोमांचक राउंड",
    rounds: [
      {
        id: 1,
        name: "राउंड 1: सिलेक्शन राउंड",
        shortDesc: "3 एक साथ 2-विकल्प प्रश्न • सबसे तेज़ सही उत्तर से गोल्ड, सिल्वर और ब्रॉन्ज़ पोडियम",
        pointsTag: "+20 / +15 / +10 बोनस",
      },
      {
        id: 2,
        name: "राउंड 2: टॉस राउंड",
        shortDesc: "6 क्रमबद्ध क्लू • जितनी जल्दी सही उत्तर लॉक करेंगे उतने अधिक अंक",
        pointsTag: "+6 से +1 अंक",
      },
      {
        id: 3,
        name: "राउंड 3: पावर प्ले",
        shortDesc: "60-सेकंड मल्टीमीडिया टर्न • 0/2/3/4 विकल्प टियर और 2x चैलेंज नियम",
        pointsTag: "±12 तक (2x = ±24)",
      },
      {
        id: 4,
        name: "राउंड 4: गुगली राउंड",
        shortDesc: "प्रत्येक प्रतियोगी के लिए अलग मज़ेदार पहेली और लॉजिक चैलेंज",
        pointsTag: "+20 / -10 अंक",
      },
      {
        id: 5,
        name: "राउंड 5: डेथ ओवर धमाका",
        shortDesc: "15 तेज़-तर्रार 2-विकल्प बज़र प्रश्न • लगातार 3 सही उत्तर पर हैट-ट्रिक बोनस!",
        pointsTag: "+5 / -5 +10 हैट-ट्रिक",
      },
    ],
    lobby: {
      studioStageTitle: "वर्चुअल स्टूडियो स्टेज और पोडियम लॉबी",
      roomCodeTitle: "रूम कोड",
      copyCode: "कोड कॉपी करें",
      copied: "कॉपी हो गया!",
      copyInvite: "निमंत्रण लिंक कॉपी",
      inviteCopied: "लिंक कॉपी हो गया!",
      playersSeated: "स्टेज पर उपस्थित",
      waitingSeat: "प्रतियोगी की प्रतीक्षा...",
      seatLabel: "पोडियम",
      youBadge: "आप",
      hostBadge: "होस्ट व्यू",
      viewerBadge: "स्क्रीन व्यूअर",
      copyViewerLink: "व्यूअर लिंक कॉपी",
      viewerLinkCopied: "व्यूअर लिंक कॉपी हो गया!",
      viewerModeNote: "स्क्रीन व्यूअर मोड — आप प्रश्न और प्रतियोगियों के उत्तर लाइव देख रहे हैं (केवल देखने के लिए)",
      botBadge: "डेमो",
      addTestContestant: "टेस्ट प्रतियोगी जोड़ें",
      removeContestant: "हटाएं",
      showScoreboard: "लाइव स्कोरबोर्ड देखें",
      hideScoreboard: "स्कोरबोर्ड बंद करें",
      previewQuestions: "स्टार्टर प्रश्न पैक देखें",
      startTournament: "टूर्नामेंट शुरू करें (राउंड 1)",
      needAtLeastOnePlayer: "शुरू करने के लिए कम से कम 1 प्रतियोगी आवश्यक है",
      waitingForHost: "होस्ट द्वारा शो शुरू करने की प्रतीक्षा हो रही है...",
      testBuzzerSound: "बज़र साउंड टेस्ट",
      leaveRoom: "रूम छोड़ें",
      backToLanding: "होम पेज पर जाएं",
      scoreboardTitle: "दादागिरी लाइव चैंपियनशिप स्कोरबोर्ड",
      rank: "रैंक",
      contestant: "प्रतियोगी",
      district: "जिला",
      podium: "पोडियम",
      points: "अंक",
      streak: "स्ट्रीक",
      questionBankTitle: "स्टार्टर टूर्नामेंट पैक (5 राउंड)",
      questionBankDesc: "सभी 5 राउंड के सैंपल प्रश्न उपलब्ध हैं। अगले चरण में पूरा प्रश्न एडिटर और लाइव राउंड कंट्रोल जुड़ेंगे।",
      podiumTiers: {
        gold: "गोल्ड पोडियम",
        silver: "सिल्वर पोडियम",
        bronze: "ब्रॉन्ज़ पोडियम",
        general: "जनरल पोडियम",
        unassigned: "क्वालिफायर शेष",
      },
      round1BannerTitle: "राउंड 1: सिलेक्शन राउंड तैयार!",
      round1BannerDesc: "6-पोडियम लॉबी और रीयल-टाइम सिंक सक्रिय है। अगले चरण में राउंड 1–5 का पूरा लाइव गेमप्ले जुड़ेगा।",
      returnToLobby: "लॉबी में लौटें",
    },
    errors: {
      enterHostName: "कृपया होस्ट का नाम दर्ज करें।",
      enterValidCode: "कृपया सही 6-अक्षर का रूम कोड दर्ज करें।",
      roomNotFound: "इस कोड का कोई रूम नहीं मिला। कृपया कोड जांचें।",
      roomFull: "यह स्टूडियो रूम भर चुका है (अधिकतम 6 प्रतियोगी पहले से जुड़े हैं)।",
      enterContestantName: "कृपया प्रतियोगी का नाम दर्ज करें।",
      enterDistrict: "कृपया अपना जिला या टीम नाम चुनें/लिखें।",
    },
  },
};

export function getDistrictLabel(districtIdOrText: string, lang: AppLanguage): string {
  const found = DISTRICT_OPTIONS.find((d) => d.id === districtIdOrText);
  if (found) return found[lang];
  return districtIdOrText;
}
