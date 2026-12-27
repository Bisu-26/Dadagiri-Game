import { AppLanguage } from "@/types/game";

export interface GameStrings {
  common: {
    questionBuilder: string;
    nextRound: string;
    endShowFinale: string;
    backToLobby: string;
    manualPoints: string;
    correct: string;
    wrong: string;
    pass: string;
    submit: string;
    locked: string;
    timeUp: string;
    seconds: string;
    simulateDemo: string;
    hostControls: string;
    yourStageView: string;
    buzzNow: string;
    buzzLockedBy: string;
    spacebarHint: string;
    waitingForHostAction: string;
    answered: string;
    pending: string;
    scoreDelta: string;
    hideAnswersBigScreen: string;
    showAnswersHost: string;
    answersHiddenNote: string;
    rightAnswerFlash: string;
    wrongAnswerFlash: string;
    scoreHiddenLabel: string;
  };
  builder: {
    title: string;
    subtitle: string;
    roundTabPrefix: string;
    addQuestion: string;
    saveQuestion: string;
    delete: string;
    edit: string;
    cancel: string;
    resetStarter: string;
    promptLabel: string;
    optionLabel: string;
    correctOptionLabel: string;
    targetAnswerLabel: string;
    aliasesLabel: string;
    clueLabel: string;
    mediaTypeLabel: string;
    mediaUrlLabel: string;
    uploadFileOrUrl: string;
    directAnswerLabel: string;
    riddleLabel: string;
    hintLabel: string;
    answerLabel: string;
    noMedia: string;
    imageMedia: string;
    audioMedia: string;
    videoMedia: string;
  };
  r1: {
    title: string;
    subtitle: string;
    questionOf: string;
    readingPhaseBadge: string;
    answeringPhaseBadge: string;
    resolvedPhaseBadge: string;
    openOptionsBuzzer: string;
    questionTimeWarning: string;
    falseStartLockedOut: string;
    chooseOptionPrompt: string;
    nextQuestion: string;
    finalizePodiums: string;
    podiumResultsTitle: string;
    correctAnswers: string;
    totalTime: string;
    starterBonus: string;
  };
  r2: {
    title: string;
    subtitle: string;
    clueNumber: string;
    revealNextClue: string;
    revealAnswer: string;
    editClue: string;
    scoreTossRound: string;
    nextTossSet: string;
    enterGuessPlaceholder: string;
    lockGuessForClue: string;
    lockFinalByClue5: string;
    targetAnswer: string;
    matchedAtClue: string;
    noMatch: string;
    overrideCorrect: string;
    overrideWrong: string;
    autoMatch: string;
  };
  r3: {
    title: string;
    subtitle: string;
    activeContestant: string;
    chooseTier: string;
    tier0: string;
    tier4: string;
    tier3: string;
    tier2: string;
    challenge2x: string;
    challengeArmed: string;
    startTimer: string;
    pauseTimer: string;
    resetTurn: string;
    openSteal: string;
    nextContestant: string;
    nextQuestion: string;
    directAnswerPlaceholder: string;
    stealModeBanner: string;
  };
  r4: {
    title: string;
    subtitle: string;
    yourSecretRiddle: string;
    hintLabel: string;
    submitRiddleAnswer: string;
    finalizeGoogly: string;
    hostRiddleMonitor: string;
    markCorrect: string;
    markWrong: string;
    nextContestant: string;
    markTimeout: string;
    turnOrderLabel: string;
  };
  r5: {
    title: string;
    subtitle: string;
    questionProgress: string;
    openBuzzer: string;
    revealAnswer: string;
    nextRapidQuestion: string;
    crownChampion: string;
    hatTrickBanner: string;
    buzzerOpenPrompt: string;
    firstBuzzerWins: string;
    pickOptionPrompt: string;
  };
  finale: {
    title: string;
    championBadge: string;
    totalScore: string;
    hatTricksLabel: string;
    bestStreakLabel: string;
    playAgainLobby: string;
    fullStatsTitle: string;
  };
}

export const GAME_STRINGS: Record<AppLanguage, GameStrings> = {
  bn: {
    common: {
      questionBuilder: "প্রশ্ন তৈরি ও এডিট",
      nextRound: "পরবর্তী রাউন্ড",
      endShowFinale: "ফিনালে ও চ্যাম্পিয়ন ঘোষণা",
      backToLobby: "লবিতে ফিরুন",
      manualPoints: "পয়েন্ট পরিবর্তন",
      correct: "সঠিক",
      wrong: "ভুল",
      pass: "পাস",
      submit: "জমা দিন",
      locked: "লক করা হয়েছে",
      timeUp: "সময় শেষ",
      seconds: "সেকেন্ড",
      simulateDemo: "ডেমো সিমুলেট করুন",
      hostControls: "হোস্ট লাইভ কন্ট্রোল ডেক",
      yourStageView: "আপনার স্টেজ স্ক্রিন",
      buzzNow: "বাজার চাপুন!",
      buzzLockedBy: "বাজার লক করেছেন:",
      spacebarHint: "কীবোর্ডের Spacebar চেপেও বাজার বাজাতে পারবেন",
      waitingForHostAction: "হোস্টের পরবর্তী নির্দেশের অপেক্ষায়...",
      answered: "উত্তর দেওয়া হয়েছে",
      pending: "অপেক্ষমান",
      scoreDelta: "পয়েন্ট আপডেট",
      hideAnswersBigScreen: "বিগ স্ক্রিন: উত্তর লুকান",
      showAnswersHost: "হোস্ট: উত্তর দেখান",
      answersHiddenNote: "বিগ স্ক্রিন মোড চালু — সঠিক উত্তর লুকানো আছে",
      rightAnswerFlash: "সঠিক উত্তর!",
      wrongAnswerFlash: "ভুল উত্তর!",
      scoreHiddenLabel: "লুকানো",
    },
    builder: {
      title: "কাস্টম কোয়েশ্চেন ব্যাংক বিল্ডার",
      subtitle: "বাংলা, ইংরেজি, হিন্দি—যেকোনো ভাষায় প্রশ্ন, ছবি, অডিও ও ভিডিও যোগ করুন।",
      roundTabPrefix: "রাউন্ড",
      addQuestion: "নতুন প্রশ্ন যোগ করুন",
      saveQuestion: "সংরক্ষণ করুন",
      delete: "মুছুন",
      edit: "এডিট",
      cancel: "বাতিল",
      resetStarter: "স্টার্টার প্যাক রিসেট",
      promptLabel: "প্রশ্ন",
      optionLabel: "অপশন",
      correctOptionLabel: "সঠিক অপশন",
      targetAnswerLabel: "মূল উত্তর",
      aliasesLabel: "বিকল্প গ্রহণযোগ্য বানান (কমা দিয়ে)",
      clueLabel: "ক্লু",
      mediaTypeLabel: "মিডিয়ার ধরন",
      mediaUrlLabel: "ছবি / অডিও / ভিডিও লিঙ্ক বা ফাইল",
      uploadFileOrUrl: "ফাইল আপলোড বা URL পেস্ট করুন",
      directAnswerLabel: "সরাসরি উত্তর (০ অপশন)",
      riddleLabel: "গুগলি ধাঁধা",
      hintLabel: "ইঙ্গিত (ঐচ্ছিক)",
      answerLabel: "সঠিক উত্তর",
      noMedia: "শুধু টেক্সট",
      imageMedia: "ছবি (Image)",
      audioMedia: "অডিও (Audio)",
      videoMedia: "ভিডিও (Video)",
    },
    r1: {
      title: "রাউন্ড ১: সিলেকশন বাজার রাউন্ড",
      subtitle: "একটি একটি করে প্রশ্ন আসবে! প্রশ্ন চলাকালীন বাজার চাপলে অপশন পাবেন না — হোস্ট বাজার ও অপশন খোলার পর আগে বাজার চেপে ২টি অপশন থেকে উত্তর দিন!",
      questionOf: "প্রশ্ন",
      readingPhaseBadge: "প্রশ্ন পড়া হচ্ছে (এখন বাজার চাপলে অপশন পাবেন না!)",
      answeringPhaseBadge: "বাজার ও অপশন খোলা — আগে বাজার চাপুন!",
      resolvedPhaseBadge: "প্রশ্ন সমাপ্ত",
      openOptionsBuzzer: "অপশন ও বাজার খুলুন",
      questionTimeWarning: "প্রশ্ন পড়ার সময় বাজার চাপলে এই প্রশ্নের অপশন বন্ধ হয়ে যাবে!",
      falseStartLockedOut: "আপনি প্রশ্ন পড়ার সময় বাজার চেপেছেন — তাই এই প্রশ্নের অপশন পাবেন না!",
      chooseOptionPrompt: "আপনি বাজার জিতেছেন! সঠিক অপশনটি বেছে নিন:",
      nextQuestion: "পরবর্তী প্রশ্ন",
      finalizePodiums: "পোডিয়াম র‍্যাঙ্কিং ও বোনাস চূড়ান্ত করুন",
      podiumResultsTitle: "পোডিয়াম উত্তোলন ও স্টার্টার বোনাস ফলাফল",
      correctAnswers: "সঠিক উত্তর",
      totalTime: "মোট সময়",
      starterBonus: "বোনাস",
    },
    r2: {
      title: "রাউন্ড ২: টস রাউন্ড (৬-ক্লু প্রোগ্রেসিভ ডিডাকশন)",
      subtitle: "প্রতিটি ক্লু দেখার পর আপনার উত্তর লক করুন। ৫ম ক্লুর মধ্যে চূড়ান্ত উত্তর জমা দিতে হবে (+৬ থেকে +১ পয়েন্ট)।",
      clueNumber: "ক্লু",
      revealNextClue: "পরবর্তী ক্লু প্রকাশ করুন",
      revealAnswer: "মূল উত্তর প্রকাশ করুন",
      editClue: "ক্লু এডিট করুন",
      scoreTossRound: "টস রাউন্ড স্কোর হিসাব করুন",
      nextTossSet: "পরবর্তী টস প্রশ্ন সেট",
      enterGuessPlaceholder: "আপনার অনুমান লিখুন (যেকোনো ভাষায়)...",
      lockGuessForClue: "এই ক্লু-তে উত্তর লক করুন",
      lockFinalByClue5: "৫ম ক্লু চূড়ান্ত উত্তর",
      targetAnswer: "মূল উত্তর",
      matchedAtClue: "মিলেছে ক্লু #",
      noMatch: "মেলেনি",
      overrideCorrect: "সঠিক ধরুন",
      overrideWrong: "ভুল ধরুন",
      autoMatch: "অটো",
    },
    r3: {
      title: "রাউন্ড ৩: পাওয়ার প্লে (১-মিনিট মাল্টিমিডিয়া ও চ্যালেঞ্জ)",
      subtitle: "৬০ সেকেন্ডের টার্ন • অপশন টায়ার বাছুন: ০ অপশন (±১২), ৪ অপশন (±১০), ৩ অপশন (±৬), ২ অপশন (±৪) • চ্যালেঞ্জ = ২x পয়েন্ট!",
      activeContestant: "সক্রিয় প্রতিযোগী",
      chooseTier: "কতগুলো অপশন দেখতে চান বাছুন:",
      tier0: "সরাসরি উত্তর (±১২)",
      tier4: "৪টি অপশন (±১০)",
      tier3: "৩টি অপশন (±৬)",
      tier2: "২টি অপশন (±৪)",
      challenge2x: "চ্যালেঞ্জ (২x পয়েন্ট)",
      challengeArmed: "২x চ্যালেঞ্জ সক্রিয়!",
      startTimer: "৬০ সে. টাইমার শুরু",
      pauseTimer: "বিরতি",
      resetTurn: "নতুন ৬০ সে. টার্ন",
      openSteal: "পাস / বাজার স্টিল খুলুন",
      nextContestant: "পরবর্তী প্রতিযোগী",
      nextQuestion: "পরবর্তী প্রশ্ন",
      directAnswerPlaceholder: "সরাসরি উত্তর লিখুন...",
      stealModeBanner: "পাস করা প্রশ্ন! অন্য প্রতিযোগীরা বাজার চেপে উত্তর চুরি (Steal) করতে পারবেন!",
    },
    r4: {
      title: "রাউন্ড ৪: গুগলি রাউন্ড (একের পর এক ধাঁধা)",
      subtitle: "আগের রাউন্ডের সর্বোচ্চ স্কোর থেকে নিম্নক্রমে একের পর এক প্রতিযোগীকে একটি করে গুগলি ধাঁধা! সঠিক = +২০, ভুল = -১০, সময় শেষ = ০।",
      yourSecretRiddle: "সক্রিয় গুগলি ধাঁধা",
      hintLabel: "ইঙ্গিত",
      submitRiddleAnswer: "গুগলি উত্তর জমা দিন",
      finalizeGoogly: "গুগলি রাউন্ড সমাপ্ত করুন",
      hostRiddleMonitor: "প্রতিযোগীদের গুগলি ক্রম (সর্বোচ্চ স্কোর থেকে)",
      markCorrect: "সঠিক (+২০)",
      markWrong: "ভুল (-১০)",
      nextContestant: "পরবর্তী প্রতিযোগী",
      markTimeout: "সময় শেষ (০)",
      turnOrderLabel: "ক্রম (উচ্চ স্কোর থেকে):",
    },
    r5: {
      title: "রাউন্ড ৫: ডেথ ওভার ধামাকা (১৫-প্রশ্নের ২-অপশন র‍্যাপিড ফায়ার)",
      subtitle: "প্রথম বাজার চেপে ২টি অপশন থেকে উত্তর দিন! সঠিক = +৫, ভুল = -৫ • টানা ৩ সঠিক উত্তরে ডেথ ওভার হ্যাট-ট্রিক (+১০ বোনাস)!",
      questionProgress: "ডেথ ওভার প্রশ্ন",
      openBuzzer: "বাজার আনলক করুন",
      revealAnswer: "উত্তর দেখান",
      nextRapidQuestion: "পরবর্তী প্রশ্ন",
      crownChampion: "চ্যাম্পিয়ন ঘোষণা করুন (ফিনালে)",
      hatTrickBanner: "ডেথ ওভার ধামাকা হ্যাট-ট্রিক! +১০ বোনাস!",
      buzzerOpenPrompt: "বাজার এখন খোলা! সবার আগে চাপুন!",
      firstBuzzerWins: "প্রথম বাজারেই উত্তর দেওয়ার সুযোগ",
      pickOptionPrompt: "আপনি বাজার জিতেছেন! ২টি অপশন থেকে উত্তর বেছে নিন:",
    },
    finale: {
      title: "দাদাগিরি সিজন চ্যাম্পিয়ন!",
      championBadge: "সিজন চ্যাম্পিয়ন",
      totalScore: "মোট পয়েন্ট",
      hatTricksLabel: "হ্যাট-ট্রিক",
      bestStreakLabel: "সেরা স্ট্রিক",
      playAgainLobby: "নতুন সিজনের জন্য লবিতে ফিরুন",
      fullStatsTitle: "চূড়ান্ত টুর্নামেন্ট পরিসংখ্যান",
    },
  },
  en: {
    common: {
      questionBuilder: "Question Bank Builder",
      nextRound: "Next Round",
      endShowFinale: "Launch Grand Finale",
      backToLobby: "Back to Lobby",
      manualPoints: "Adjust Points",
      correct: "Correct",
      wrong: "Wrong",
      pass: "Pass",
      submit: "Submit",
      locked: "Locked In",
      timeUp: "Time Up",
      seconds: "sec",
      simulateDemo: "Simulate Demo Players",
      hostControls: "Host Live Control Deck",
      yourStageView: "Your Contestant View",
      buzzNow: "HIT BUZZER!",
      buzzLockedBy: "Buzzer Locked By:",
      spacebarHint: "Press Spacebar or tap the buzzer",
      waitingForHostAction: "Waiting for Host control...",
      answered: "Answered",
      pending: "Pending",
      scoreDelta: "Score Update",
      hideAnswersBigScreen: "Big Screen: Hide Answers",
      showAnswersHost: "Host: Show Answers",
      answersHiddenNote: "Big Screen Safe Mode ON — Correct answers hidden",
      rightAnswerFlash: "CORRECT ANSWER!",
      wrongAnswerFlash: "WRONG ANSWER!",
      scoreHiddenLabel: "Hidden",
    },
    builder: {
      title: "Custom Question Bank Builder",
      subtitle: "Create, edit, or delete questions in Bengali, Hindi, English, or any language with media clues.",
      roundTabPrefix: "Round",
      addQuestion: "Add Question",
      saveQuestion: "Save",
      delete: "Delete",
      edit: "Edit",
      cancel: "Cancel",
      resetStarter: "Reset Starter Pack",
      promptLabel: "Question Prompt",
      optionLabel: "Option",
      correctOptionLabel: "Correct Option",
      targetAnswerLabel: "Target Answer",
      aliasesLabel: "Accepted Aliases (comma-separated)",
      clueLabel: "Clue",
      mediaTypeLabel: "Media Type",
      mediaUrlLabel: "Image / Audio / Video URL or Upload",
      uploadFileOrUrl: "Upload local file or paste URL",
      directAnswerLabel: "Direct Answer (0 options)",
      riddleLabel: "Googly Riddle",
      hintLabel: "Hint (optional)",
      answerLabel: "Correct Answer",
      noMedia: "Text Only",
      imageMedia: "Image",
      audioMedia: "Audio",
      videoMedia: "Video",
    },
    r1: {
      title: "Round 1: Selection Buzzer Round",
      subtitle: "Questions run 1-by-1! Wait until Host unlocks options — pressing buzzer during Question Time locks you out of options!",
      questionOf: "Question",
      readingPhaseBadge: "Question Time (Buzzing now locks you out of options!)",
      answeringPhaseBadge: "Options & Buzzer LIVE — Hit buzzer first!",
      resolvedPhaseBadge: "Question Resolved",
      openOptionsBuzzer: "Unlock Options & Buzzer",
      questionTimeWarning: "Buzzing during Question Time forfeits your options for this question!",
      falseStartLockedOut: "Early buzz during Question Time! You cannot access options for this question.",
      chooseOptionPrompt: "You won the buzzer! Pick your answer from the 2 options:",
      nextQuestion: "Next Question",
      finalizePodiums: "Finalize & Elevate Podiums",
      podiumResultsTitle: "Podium Elevation & Starter Bonus Results",
      correctAnswers: "Correct",
      totalTime: "Total Time",
      starterBonus: "Bonus",
    },
    r2: {
      title: "Round 2: Toss Round (6-Clue Progressive Deduction)",
      subtitle: "Lock your written guess after each clue. Must submit final locked guess by Clue 5 (+6 down to +1 pts).",
      clueNumber: "Clue",
      revealNextClue: "Reveal Next Clue",
      revealAnswer: "Reveal Target Answer",
      editClue: "Edit Clue",
      scoreTossRound: "Score & Finalize Toss Round",
      nextTossSet: "Next Toss Clue Set",
      enterGuessPlaceholder: "Type your written guess (any language)...",
      lockGuessForClue: "Lock Guess at Clue",
      lockFinalByClue5: "Clue 5 Final Lock",
      targetAnswer: "Target Answer",
      matchedAtClue: "Matched at Clue #",
      noMatch: "No Match",
      overrideCorrect: "Mark Correct",
      overrideWrong: "Mark Wrong",
      autoMatch: "Auto",
    },
    r3: {
      title: "Round 3: Power Play (1-Minute Multimedia & Challenge)",
      subtitle: "60s individual turn • Choose option tier: No options (±12), 4 options (±10), 3 options (±6), 2 options (±4) • Challenge = 2x!",
      activeContestant: "Active Contestant",
      chooseTier: "Select your option reveal tier:",
      tier0: "Direct Answer (±12)",
      tier4: "4 Options (±10)",
      tier3: "3 Options (±6)",
      tier2: "2 Options (±4)",
      challenge2x: "CHALLENGE (2x Stakes)",
      challengeArmed: "2x CHALLENGE ARMED!",
      startTimer: "Start 60s Timer",
      pauseTimer: "Pause",
      resetTurn: "Reset 60s Turn",
      openSteal: "Pass / Open Buzzer Steal",
      nextContestant: "Next Contestant",
      nextQuestion: "Next Question",
      directAnswerPlaceholder: "Type direct answer...",
      stealModeBanner: "Passed Prompt! Other contestants can press Buzzer to steal!",
    },
    r4: {
      title: "Round 4: Googly Round (1-by-1 Riddles)",
      subtitle: "Asked one by one in descending order of score (1 question per contestant)! Correct = +20, Wrong = -10, Timeout = 0.",
      yourSecretRiddle: "Active Googly Riddle",
      hintLabel: "Hint",
      submitRiddleAnswer: "Lock Googly Answer",
      finalizeGoogly: "Complete Googly Round",
      hostRiddleMonitor: "Contestant Turn Queue (Highest Score First)",
      markCorrect: "Correct (+20)",
      markWrong: "Wrong (-10)",
      nextContestant: "Next Contestant",
      markTimeout: "Timeout (0)",
      turnOrderLabel: "Turn Order (High → Low):",
    },
    r5: {
      title: "Round 5: Death Over Dhamaka (15-Question 2-Option Rapid Fire)",
      subtitle: "Buzz first and choose from 2 options! +5 Correct, -5 Wrong • 3 consecutive hits trigger HAT-TRICK (+10 bonus)!",
      questionProgress: "Death Over Question",
      openBuzzer: "Unlock Buzzer",
      revealAnswer: "Reveal Answer",
      nextRapidQuestion: "Next Question",
      crownChampion: "Crown Season Champion",
      hatTrickBanner: "DEATH OVER DHAMAKA HAT-TRICK! +10 BONUS!",
      buzzerOpenPrompt: "Buzzer is LIVE! Hit first to answer!",
      firstBuzzerWins: "First buzzer claims the answer",
      pickOptionPrompt: "You won the buzzer! Select from the 2 options:",
    },
    finale: {
      title: "DADAGIRI Season Champion!",
      championBadge: "SEASON CHAMPION",
      totalScore: "Total Score",
      hatTricksLabel: "Hat-Tricks",
      bestStreakLabel: "Best Streak",
      playAgainLobby: "Return to Lobby for New Match",
      fullStatsTitle: "Full Tournament Standings & Stats",
    },
  },
  hi: {
    common: {
      questionBuilder: "प्रश्न बैंक बिल्डर",
      nextRound: "अगला राउंड",
      endShowFinale: "ग्रैंड फिनाले और विजेता",
      backToLobby: "लॉबी में लौटें",
      manualPoints: "अंक बदलें",
      correct: "सही",
      wrong: "गलत",
      pass: "पास",
      submit: "जमा करें",
      locked: "लॉक हो गया",
      timeUp: "समय समाप्त",
      seconds: "सेकंड",
      simulateDemo: "डेमो सिमुलेट करें",
      hostControls: "होस्ट लाइव कंट्रोल डेक",
      yourStageView: "आपका स्टेज व्यू",
      buzzNow: "बज़र दबाएं!",
      buzzLockedBy: "बज़र लॉक किया:",
      spacebarHint: "कीबोर्ड का Spacebar दबाकर भी बज़र बजा सकते हैं",
      waitingForHostAction: "होस्ट के अगले निर्देश की प्रतीक्षा...",
      answered: "उत्तर दिया गया",
      pending: "बाकी",
      scoreDelta: "अंक अपडेट",
      hideAnswersBigScreen: "बिग स्क्रीन: उत्तर छुपाएं",
      showAnswersHost: "होस्ट: उत्तर दिखाएं",
      answersHiddenNote: "बिग स्क्रीन मोड चालू — सही उत्तर छुपाए गए हैं",
      rightAnswerFlash: "सही उत्तर!",
      wrongAnswerFlash: "गलत उत्तर!",
      scoreHiddenLabel: "छुपा हुआ",
    },
    builder: {
      title: "कस्टम प्रश्न बैंक बिल्डर",
      subtitle: "हिंदी, बंगाली, अंग्रेज़ी या किसी भी भाषा में प्रश्न, चित्र, ऑडियो और वीडियो जोड़ें।",
      roundTabPrefix: "राउंड",
      addQuestion: "नया प्रश्न जोड़ें",
      saveQuestion: "सेव करें",
      delete: "हटाएं",
      edit: "संपादित करें",
      cancel: "रद्द करें",
      resetStarter: "स्टार्टर पैक रीसेट",
      promptLabel: "प्रश्न",
      optionLabel: "विकल्प",
      correctOptionLabel: "सही विकल्प",
      targetAnswerLabel: "मुख्य उत्तर",
      aliasesLabel: "अन्य मान्य उत्तर (कॉमा से अलग)",
      clueLabel: "क्लू",
      mediaTypeLabel: "मीडिया प्रकार",
      mediaUrlLabel: "इमेज / ऑडियो / वीडियो लिंक या फ़ाइल",
      uploadFileOrUrl: "फ़ाइल अपलोड या URL पेस्ट करें",
      directAnswerLabel: "सीधा उत्तर (0 विकल्प)",
      riddleLabel: "गुगली पहेली",
      hintLabel: "संकेत (वैकल्पिक)",
      answerLabel: "सही उत्तर",
      noMedia: "केवल टेक्स्ट",
      imageMedia: "चित्र (Image)",
      audioMedia: "ऑडियो (Audio)",
      videoMedia: "वीडियो (Video)",
    },
    r1: {
      title: "राउंड 1: सिलेक्शन बज़र राउंड",
      subtitle: "एक-एक करके प्रश्न आएंगे! प्रश्न पढ़ते समय बज़र दबाने पर विकल्प नहीं मिलेंगे — होस्ट के खोलने पर बज़र दबाएं और 2 विकल्पों से चुनें!",
      questionOf: "प्रश्न",
      readingPhaseBadge: "प्रश्न पढ़ा जा रहा है (अभी बज़र दबाने पर विकल्प बंद हो जाएंगे!)",
      answeringPhaseBadge: "बज़र और विकल्प खुले — पहले बज़र दबाएं!",
      resolvedPhaseBadge: "प्रश्न समाप्त",
      openOptionsBuzzer: "विकल्प और बज़र खोलें",
      questionTimeWarning: "प्रश्न पढ़ते समय बज़र दबाने से आपको इस प्रश्न के विकल्प नहीं मिलेंगे!",
      falseStartLockedOut: "आपने प्रश्न के समय बज़र दबा दिया — इस प्रश्न के विकल्प बंद हैं!",
      chooseOptionPrompt: "आपने बज़र जीता! 2 विकल्पों में से उत्तर चुनें:",
      nextQuestion: "अगला प्रश्न",
      finalizePodiums: "पोडियम रैंकिंग और बोनस घोषित करें",
      podiumResultsTitle: "पोडियम उन्नयन और स्टार्टर बोनस परिणाम",
      correctAnswers: "सही उत्तर",
      totalTime: "कुल समय",
      starterBonus: "बोनस",
    },
    r2: {
      title: "राउंड 2: टॉस राउंड (6-क्लू प्रोग्रेसिव डिडक्शन)",
      subtitle: "हर क्लू के बाद अपना उत्तर लॉक करें। 5वें क्लू तक अंतिम उत्तर लॉक करना अनिवार्य है (+6 से +1 अंक)।",
      clueNumber: "क्लू",
      revealNextClue: "अगला क्लू दिखाएं",
      revealAnswer: "मुख्य उत्तर दिखाएं",
      editClue: "क्लू बदलें",
      scoreTossRound: "टॉस राउंड स्कोर जोड़ें",
      nextTossSet: "अगला टॉस सेट",
      enterGuessPlaceholder: "अपना अनुमान लिखें (किसी भी भाषा में)...",
      lockGuessForClue: "इस क्लू पर उत्तर लॉक करें",
      lockFinalByClue5: "5वां क्लू अंतिम लॉक",
      targetAnswer: "मुख्य उत्तर",
      matchedAtClue: "मैच हुआ क्लू #",
      noMatch: "मैच नहीं",
      overrideCorrect: "सही मानें",
      overrideWrong: "गलत मानें",
      autoMatch: "ऑटो",
    },
    r3: {
      title: "राउंड 3: पावर प्ले (1-मिनट मल्टीमीडिया व चैलेंज)",
      subtitle: "60 सेकंड की बारी • विकल्प चुनें: 0 विकल्प (±12), 4 विकल्प (±10), 3 विकल्प (±6), 2 विकल्प (±4) • चैलेंज = 2x अंक!",
      activeContestant: "सक्रिय प्रतियोगी",
      chooseTier: "विकल्प टियर चुनें:",
      tier0: "सीधा उत्तर (±12)",
      tier4: "4 विकल्प (±10)",
      tier3: "3 विकल्प (±6)",
      tier2: "2 विकल्प (±4)",
      challenge2x: "चैलेंज (2x दांव)",
      challengeArmed: "2x चैलेंज सक्रिय!",
      startTimer: "60 से. टाइमर शुरू",
      pauseTimer: "रोकें",
      resetTurn: "नई 60 से. बारी",
      openSteal: "पास / बज़र स्टील खोलें",
      nextContestant: "अगला प्रतियोगी",
      nextQuestion: "अगला प्रश्न",
      directAnswerPlaceholder: "सीधा उत्तर लिखें...",
      stealModeBanner: "पास किया गया प्रश्न! अन्य प्रतियोगी बज़र दबाकर उत्तर दे सकते हैं!",
    },
    r4: {
      title: "राउंड 4: गुगली राउंड (एक-एक करके पहेलियाँ)",
      subtitle: "पिछले राउंड के उच्चतम स्कोर के घटते क्रम में हर प्रतियोगी को एक-एक गुगली पहेली! सही = +20, गलत = -10, समय समाप्त = 0।",
      yourSecretRiddle: "सक्रिय गुगली पहेली",
      hintLabel: "संकेत",
      submitRiddleAnswer: "गुगली उत्तर लॉक करें",
      finalizeGoogly: "गुगली राउंड पूरा करें",
      hostRiddleMonitor: "प्रतियोगियों का क्रम (उच्च स्कोर से)",
      markCorrect: "सही (+20)",
      markWrong: "गलत (-10)",
      nextContestant: "अगला प्रतियोगी",
      markTimeout: "समय समाप्त (0)",
      turnOrderLabel: "क्रम (उच्च → निम्न स्कोर):",
    },
    r5: {
      title: "राउंड 5: डेथ ओवर धमाका (15-प्रश्न 2-विकल्प रैपिड फायर)",
      subtitle: "पहले बज़र दबाकर 2 विकल्पों में से उत्तर चुनें! सही = +5, गलत = -5 • लगातार 3 सही पर हैट-ट्रिक (+10)!",
      questionProgress: "डेथ ओवर प्रश्न",
      openBuzzer: "बज़र अनलॉक करें",
      revealAnswer: "उत्तर दिखाएं",
      nextRapidQuestion: "अगला प्रश्न",
      crownChampion: "सीज़न चैंपियन घोषित करें",
      hatTrickBanner: "डेथ ओवर धमाका हैट-ट्रिक! +10 बोनस!",
      buzzerOpenPrompt: "बज़र लाइव है! सबसे पहले दबाएं!",
      firstBuzzerWins: "पहला बज़र दबाने वाला उत्तर देगा",
      pickOptionPrompt: "आपने बज़र जीता! 2 विकल्पों में से उत्तर चुनें:",
    },
    finale: {
      title: "दादागिरी सीज़न चैंपियन!",
      championBadge: "सीज़न चैंपियन",
      totalScore: "कुल अंक",
      hatTricksLabel: "हैट-ट्रिक",
      bestStreakLabel: "सर्वश्रेष्ठ स्ट्रीक",
      playAgainLobby: "नए मैच के लिए लॉबी में लौटें",
      fullStatsTitle: "अंतिम टूर्नामेंट स्कोरकार्ड",
    },
  },
};
