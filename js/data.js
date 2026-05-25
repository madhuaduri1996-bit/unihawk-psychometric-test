const LEVELS = {
  junior: { label: "Junior Level",  icon: "🌱", pill: "pill-junior", pillText: "Junior", desc: "Entry-level · Foundational roles",   inst: "Please answer honestly. There are no right or wrong answers." },
  mid:    { label: "Mid Level",     icon: "⚡", pill: "pill-mid",    pillText: "Mid",    desc: "Specialist & team roles",            inst: "Please answer with examples where possible." },
  senior: { label: "Senior Level",  icon: "🦅", pill: "pill-senior", pillText: "Senior", desc: "Leadership & management",           inst: "Please answer with clear reasoning and examples wherever possible." }
};

const QS = {
  junior: [
    "If you don't understand something, what do you usually do first?",
    "You made a mistake but no one noticed. What would you do?",
    "If you are given a task with very little guidance, how will you approach it?",
    "What motivates you more — appreciation or personal growth? Why?",
    "How do you react when something doesn't go as planned?",
    "If someone criticizes your work, how do you respond?",
    "You have two small tasks and one slightly difficult task. Which one will you pick first and why?",
    "If a person misunderstands you, how will you handle it?",
    "What would you do if you feel nervous while speaking to someone new?",
    "How do you stay motivated when doing repetitive work?",
    "If you see someone doing better than you, what would be your reaction?",
    "How do you handle pressure when multiple things are expected from you?",
    "If you don't agree with something, do you speak up or stay silent? Why?",
    "What does responsibility mean to you?",
    "What is one habit you would like to improve in yourself?"
  ],
  mid: [
    "If you have to choose between speed and quality, how do you decide?",
    "You are handling multiple responsibilities and one task starts slipping. What will you do?",
    "If someone in your team is not performing well, how will you handle it?",
    "You are given a task outside your comfort zone. What is your approach?",
    "If you strongly disagree with a decision made by your manager, what would you do?",
    "How do you approach solving a problem when you don't have all the information?",
    "If a plan you worked on fails, how do you respond?",
    "You have limited time and resources. How will you prioritize your work?",
    "If you need help, how do you decide when to ask for it?",
    "How do you handle situations where expectations are unclear?",
    "If you had to influence someone to agree with you, how would you do it?",
    "What is more important — consistency or innovation? Why?",
    "How do you handle repeated setbacks?",
    "What does ownership mean to you in a professional setting?",
    "Describe a moment when you had to step up beyond your job role. What did you do and what did you learn from it?"
  ],
  senior: [
    "How do you make decisions when there is no clear right answer?",
    "If your team is underperforming, what would be your first step?",
    "How do you handle conflicts between team members?",
    "If a high-performing employee becomes difficult to manage, how will you deal with it?",
    "How do you balance business goals with team well-being?",
    "If a major decision you made turns out to be wrong, how would you handle it?",
    "How do you ensure accountability within your team?",
    "If your team disagrees with your decision, what would you do?",
    "How do you identify and develop talent in your team?",
    "If you have limited resources but high expectations, how will you manage?",
    "How do you handle pressure from senior leadership?",
    "What is your approach to long-term planning and strategy?",
    "How do you measure success for yourself and your team?",
    "What kind of work culture do you believe in and why?",
    "What defines a strong leader in your opinion?"
  ]
};
