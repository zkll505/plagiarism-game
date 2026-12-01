// THE QUIZ. This is the only file you need to replace to make a new quiz.
// See QUIZ_GUIDE.md for the format (you can hand that guide to an AI along with your questions). 
window.QUIZ = {
  title: "Plagiarism Quest",
  created: "2026-11-29", // change this date whenever you publish a new quiz: it resets everyone's saved progress
  questionsPerNode: 3,
  intro: "Walk the forest path and answer the questions. Every question you finish unlocks the paths above it.",
  outro: "Remember: when in doubt, cite it. Ask your teacher or school librarian if you're unsure how to credit a source.",

  questions: [
    // ---------- Difficulty 1 ----------
    {
      type: "mc", difficulty: 1, topic: "What Is Plagiarism?",
      question: "Which of these best describes plagiarism?",
      options: [
        "Presenting someone else's words or ideas as your own",
        "Reading a lot of sources before writing",
        "Using a dictionary to check spelling",
        "Writing about a topic someone else has written about",
      ],
      answer: "Presenting someone else's words or ideas as your own",
      explain: "Plagiarism is about credit: using others' work without saying where it came from.",
    },
    {
      type: "tf", difficulty: 1, topic: "What Is Plagiarism?",
      question: "If you change a few words in a sentence you copied, it is no longer plagiarism.",
      answer: false,
      hint: "Think about whose idea and sentence structure it still is.",
      explain: "Swapping a few words (\"patchwriting\") is still plagiarism. The ideas and structure are still someone else's.",
    },
    {
      type: "fill", difficulty: 1, topic: "What Is Plagiarism?",
      question: "Using someone else's work without giving them credit is called ___.",
      answer: ["plagiarism", "plagiarizing", "plagiarising"],
      explain: "Plagiarism comes from the Latin word for \"kidnapper\".",
    },
    {
      type: "multi", difficulty: 1, topic: "Giving Credit",
      question: "Which of these need to be credited if you use them? (Select all that apply.)",
      options: ["A photo from a website", "A quote from a book", "A chart from a news article", "Your own original opinion"],
      answer: ["A photo from a website", "A quote from a book", "A chart from a news article"],
      hint: "Images and data count too, not just words.",
      explain: "Images, charts, and data all come from someone. Only your own original thoughts don't need a citation.",
    },
    {
      type: "tf", difficulty: 1, topic: "Giving Credit",
      question: "Plagiarism can happen by accident.",
      answer: true,
      explain: "Forgetting a citation or losing track of where notes came from is still plagiarism, which is why careful note-taking matters.",
    },
    {
      type: "bank", difficulty: 1, topic: "Giving Credit",
      question: "When you use a source, you should ___ it so readers can ___ the original.",
      answer: ["cite", "find"],
      extra: ["hide", "copy", "ignore"],
      explain: "Citations give credit and let readers find the original source.",
    },

    // ---------- Difficulty 2 ----------
    {
      type: "mc", difficulty: 2, topic: "Quoting",
      question: "When you copy someone's exact words, what must you add besides a citation?",
      options: ["Quotation marks", "Bold text", "A footnote saying \"copied\"", "Nothing else"],
      answer: "Quotation marks",
      explain: "Exact words need quotation marks AND a citation.",
    },
    {
      type: "tf", difficulty: 2, topic: "Quoting",
      question: "A citation alone is enough when you copy a whole paragraph word for word without quotation marks.",
      answer: false,
      explain: "Without quotation marks, readers think the wording is yours. Exact wording always needs quotation marks.",
    },
    {
      type: "fill", difficulty: 2, topic: "Quoting",
      question: "Using a source's exact words inside quotation marks is called a direct ___.",
      answer: ["quote", "quotation"],
      explain: "Direct quotes should be used sparingly, mainly when the exact wording matters.",
    },
    {
      type: "mc", difficulty: 2, topic: "Paraphrasing",
      source: "Bees are essential pollinators, and their decline threatens many of the crops humans rely on for food.",
      question: "Which is the best paraphrase of the source?",
      options: [
        "Bees are important pollinators, and their decline threatens many crops humans rely on for food.",
        "Many food crops depend on bees to pollinate them, so falling bee populations put our food supply at risk (Source).",
        "Bees are essential pollinators and their decline is a threat.",
        "Many food crops depend on bees to pollinate them, so falling bee populations put our food supply at risk.",
      ],
      answer: "Many food crops depend on bees to pollinate them, so falling bee populations put our food supply at risk (Source).",
      hint: "A good paraphrase changes the wording AND the structure, and still gives credit.",
      explain: "It restates the idea in new words and structure, and still cites the source. Paraphrases need citations too.",
    },
    {
      type: "order", difficulty: 2, topic: "Paraphrasing",
      question: "Put the steps for writing a good paraphrase in order.",
      answer: [
        "Read the passage until you understand it",
        "Cover the original and write the idea in your own words",
        "Compare with the original to check you didn't copy phrases",
        "Add a citation",
      ],
      explain: "Writing from memory instead of looking at the original helps you avoid patchwriting.",
    },
    {
      type: "tf", difficulty: 2, topic: "Paraphrasing",
      question: "A paraphrase does not need a citation because it's in your own words.",
      answer: false,
      explain: "The words are yours but the idea isn't, so it still needs a citation.",
    },

    // ---------- Difficulty 3 ----------
    {
      type: "mc", difficulty: 3, topic: "Common Knowledge",
      question: "Which statement is most likely common knowledge that does NOT need a citation?",
      options: [
        "The Earth orbits the Sun.",
        "42% of teens read news on social media daily.",
        "A 2021 study found bees can count to four.",
        "An expert argues that homework should be banned.",
      ],
      answer: "The Earth orbits the Sun.",
      hint: "Specific numbers, studies, and opinions come from someone.",
      explain: "Widely known, easily verified facts are common knowledge. Statistics, studies, and opinions need citations.",
    },
    {
      type: "tf", difficulty: 3, topic: "Common Knowledge",
      question: "If you're not sure whether something is common knowledge, it's safest to cite it.",
      answer: true,
      explain: "When in doubt, cite. An extra citation never hurts, but a missing one can.",
    },
    {
      type: "fill", difficulty: 3, topic: "Common Knowledge",
      question: "Facts that most people know and can find in many general sources are called common ___.",
      answer: "knowledge",
    },
    {
      type: "tf", difficulty: 3, topic: "Self & Group Work",
      question: "Turning in an essay you wrote for another class, without permission, can count as plagiarism.",
      answer: true,
      explain: "This is called self-plagiarism. Reusing your old work usually needs your teacher's permission.",
    },
    {
      type: "mc", difficulty: 3, topic: "Self & Group Work",
      question: "Your friend lets you copy their homework answers. Who is breaking academic honesty rules?",
      options: ["Both of you", "Only you", "Only your friend", "Neither, since your friend agreed"],
      answer: "Both of you",
      explain: "Knowingly sharing work for someone to copy is also academic dishonesty.",
    },
    {
      type: "bank", difficulty: 3, topic: "Self & Group Work",
      question: "In a group project, each member should only take credit for work they ___, and the group should ___ any outside sources.",
      answer: ["did", "cite"],
      extra: ["copied", "hide", "skipped"],
    },

    // ---------- Difficulty 4 ----------
    {
      type: "mc", difficulty: 4, topic: "Citing Sources",
      question: "What is the main purpose of a Works Cited or References page?",
      options: [
        "To list the full details of every source you used",
        "To make the paper longer",
        "To list every website you visited",
        "To prove you used the internet",
      ],
      answer: "To list the full details of every source you used",
      explain: "It lets readers find each source you cited in your paper.",
    },
    {
      type: "multi", difficulty: 4, topic: "Citing Sources",
      question: "Which details are usually part of a citation? (Select all that apply.)",
      options: ["Author", "Title", "Publication date", "Your grade on the assignment"],
      answer: ["Author", "Title", "Publication date"],
    },
    {
      type: "fill", difficulty: 4, topic: "Citing Sources",
      question: "A short citation inside your sentence, like (Smith, 2020), is called an in-___ citation.",
      answer: ["text", "text citation"],
      explain: "In-text citations point to the full entry on your Works Cited / References page.",
    },
    {
      type: "tf", difficulty: 4, topic: "AI & Online Tools",
      question: "Submitting an essay written by an AI chatbot as your own work can be plagiarism or academic dishonesty.",
      answer: true,
      explain: "Always follow your teacher's AI policy, and be open about when and how you used AI.",
    },
    {
      type: "mc", difficulty: 4, topic: "AI & Online Tools",
      question: "Your teacher allows AI for brainstorming only. Which use is OK?",
      options: [
        "Asking AI for possible topic ideas, then researching and writing yourself",
        "Having AI write your introduction",
        "Pasting AI text into your essay and changing a few words",
        "Using a paraphrasing tool to reword an article",
      ],
      answer: "Asking AI for possible topic ideas, then researching and writing yourself",
      explain: "Brainstorming help is fine when allowed. The writing and ideas in your paper need to be your own.",
    },
    {
      type: "tf", difficulty: 4, topic: "AI & Online Tools",
      question: "Running copied text through a paraphrasing tool makes it your own work.",
      answer: false,
      explain: "Automatically reworded text is still someone else's work and ideas.",
    },

    // ---------- Difficulty 5 ----------
    {
      type: "mc", difficulty: 5, topic: "Final Challenge",
      source: "The printing press, introduced in Europe around 1440, made books cheaper and helped spread literacy across the continent.",
      question: "A student writes: \"The printing press made books cheaper and helped spread literacy across Europe.\" with no citation. What's wrong?",
      options: [
        "It's too close to the original wording and has no citation",
        "Nothing, it's common knowledge",
        "It should have used bold text",
        "Nothing, because a few words were changed",
      ],
      answer: "It's too close to the original wording and has no citation",
      explain: "This is patchwriting: the structure and most phrases are copied, and the source isn't credited.",
    },
    {
      type: "order", difficulty: 5, topic: "Final Challenge",
      question: "Order these from MOST to LEAST serious academic honesty problem.",
      answer: [
        "Buying an essay online and submitting it",
        "Copying a paragraph word for word with no citation",
        "Paraphrasing an idea but forgetting the citation",
        "Citing correctly but with a small formatting mistake",
      ],
      hint: "Think about how much of the work isn't yours and whether it was on purpose.",
    },
    {
      type: "bank", difficulty: 5, topic: "Final Challenge",
      question: "Exact words need ___ marks and a citation; a paraphrase needs new wording and a ___.",
      answer: ["quotation", "citation"],
      extra: ["question", "summary", "picture"],
    },
  ],
};
