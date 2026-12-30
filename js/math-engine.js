import { SKILLS, THEMES } from './config.js';

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function makeChoices(answer, minVal = 0, maxVal = 25, count = 4) {
  const set = new Set([answer]);
  const offsets = [-3, -2, -1, 1, 2, 3, 4, -4, 5];
  let guard = 0;
  while (set.size < count && guard < 60) {
    guard++;
    const candidate = answer + pick(offsets);
    if (candidate >= minVal && candidate <= Math.max(maxVal, answer + 4) && candidate !== answer) {
      set.add(candidate);
    }
  }
  while (set.size < count) {
    set.add(answer + set.size);
  }
  return Array.from(set).sort(() => Math.random() - 0.5);
}

export function generateQuestion(skillId, profile, familyNames) {
  const theme = THEMES[profile.theme] || THEMES.unicorn;
  const skillState = profile.skills[skillId] || { level: 1 };
  const level = Math.max(1, skillState.level || 1);
  const emoji = pick(theme.itemEmojis);
  const mom = familyNames.mom || 'Mom';
  const dad = familyNames.dad || 'Dad';
  const dog1 = familyNames.dog1 || 'Tsocha';
  const dog2 = familyNames.dog2 || 'Puppy';

  if (skillId === 'addition') {
    let a, b;
    if (level === 1) {
      a = randInt(2, 6);
      const minB = a === 2 ? 3 : 2;
      b = randInt(minB, Math.max(minB, Math.min(7, 11 - a)));
    } else if (level === 2) {
      a = randInt(3, 9);
      b = randInt(2, 15 - a);
    } else if (level === 3) {
      a = randInt(5, 11);
      b = randInt(4, 20 - a);
    } else if (level === 4) {
      if (Math.random() < 0.5) {
        a = randInt(4, 10);
        b = a; // doubles!
      } else {
        a = randInt(2, 9);
        b = 10 - a; // make 10!
      }
    } else {
      a = randInt(10, 19);
      b = randInt(2, 9);
    }
    const answer = a + b;
    const modePool = answer <= 12 ? ['bubbles', 'manipulatives', 'number_line'] : answer <= 20 ? ['bubbles', 'number_line'] : ['bubbles'];
    const mode = pick(modePool);

    return {
      skillId,
      level,
      mode,
      op: '+',
      a,
      b,
      answer,
      emoji,
      prompt: `${a} + ${b} = ?`,
      spokenPrompt: `What is ${a} plus ${b}?`,
      hintText: `Let's count ${a} and then ${b} more!`,
      choices: makeChoices(answer, answer >= 2 ? 1 : 0, Math.max(12, answer + 4), 4),
      visualGroups: [a, b],
    };
  }

  if (skillId === 'subtraction') {
    let a, b;
    if (level === 1) {
      a = randInt(5, 11);
      b = randInt(2, Math.min(a - 2, 6));
    } else if (level === 2) {
      a = randInt(6, 15);
      b = randInt(2, Math.min(a - 1, 8));
    } else if (level === 3) {
      a = randInt(10, 20);
      b = randInt(3, Math.min(a - 1, 10));
    } else {
      a = randInt(8, 22);
      b = randInt(2, Math.min(a - 1, 11));
    }
    const answer = a - b;
    const modePool = a <= 12 ? ['bubbles', 'manipulatives', 'number_line'] : a <= 20 ? ['bubbles', 'number_line'] : ['bubbles'];
    const mode = pick(modePool);

    return {
      skillId,
      level,
      mode,
      op: '-',
      a,
      b,
      answer,
      emoji,
      prompt: `${a} − ${b} = ?`,
      spokenPrompt: `If you have ${a} and take away ${b}, how many are left?`,
      hintText: `Start at ${a} and hop back ${b}!`,
      choices: makeChoices(answer, 0, a, 4),
      visualGroups: [a, b],
    };
  }

  if (skillId === 'missing_number') {
    let a, b, total;
    if (level === 1) {
      total = randInt(5, 11);
      a = randInt(2, total - 2);
      b = total - a;
      return {
        skillId,
        level,
        mode: 'bubbles',
        op: 'missing_b',
        a,
        b,
        total,
        answer: b,
        emoji,
        prompt: `${a} + ? = ${total}`,
        spokenPrompt: `${a} plus what number makes ${total}?`,
        hintText: `Start at ${a} and count up to ${total}!`,
        choices: makeChoices(b, 0, total, 4),
        visualGroups: [a, total],
      };
    } else if (level === 2) {
      total = randInt(5, 12);
      b = randInt(1, total - 1);
      a = total - b;
      return {
        skillId,
        level,
        mode: 'bubbles',
        op: 'missing_a',
        a,
        b,
        total,
        answer: a,
        emoji,
        prompt: `? + ${b} = ${total}`,
        spokenPrompt: `What number plus ${b} makes ${total}?`,
        hintText: `Count how many more ${b} needs to reach ${total}!`,
        choices: makeChoices(a, 0, total, 4),
        visualGroups: [b, total],
      };
    } else {
      total = randInt(10, 20);
      a = randInt(3, total - 2);
      b = total - a;
      return {
        skillId,
        level,
        mode: 'bubbles',
        op: 'missing_b',
        a,
        b,
        total,
        answer: b,
        emoji,
        prompt: `${a} + ? = ${total}`,
        spokenPrompt: `${a} plus how many more makes ${total}?`,
        hintText: `Count up from ${a} to ${total}!`,
        choices: makeChoices(b, 0, total, 4),
        visualGroups: [a, total],
      };
    }
  }

  if (skillId === 'compare') {
    let leftVal, rightVal, leftLabel, rightLabel;
    if (level === 1) {
      leftVal = randInt(1, 10);
      rightVal = randInt(1, 10);
      leftLabel = String(leftVal);
      rightLabel = String(rightVal);
    } else if (level === 2) {
      leftVal = randInt(4, 20);
      rightVal = randInt(4, 20);
      leftLabel = String(leftVal);
      rightLabel = String(rightVal);
    } else {
      const a1 = randInt(1, 7), a2 = randInt(1, 6);
      const b1 = randInt(1, 7), b2 = randInt(1, 6);
      leftVal = a1 + a2;
      rightVal = b1 + b2;
      leftLabel = `${a1} + ${a2}`;
      rightLabel = `${b1} + ${b2}`;
    }
    const answer = leftVal > rightVal ? '>' : leftVal < rightVal ? '<' : '=';
    return {
      skillId,
      level,
      mode: 'compare',
      op: 'compare',
      leftVal,
      rightVal,
      leftLabel,
      rightLabel,
      answer,
      emoji,
      prompt: `${leftLabel}  ○  ${rightLabel}`,
      spokenPrompt: `Which side is bigger, ${leftLabel.replace('+', 'plus')}, or ${rightLabel.replace('+', 'plus')}? Or are they equal?`,
      hintText: `Count both sides carefully to see which has more!`,
      choices: ['>', '=', '<'],
    };
  }

  if (skillId === 'bond_bridge') {
    const maxWhole = level === 1 ? 6 : level === 2 ? 10 : 15;
    const whole = randInt(level === 1 ? 3 : 5, maxWhole);
    const leftPart = randInt(1, whole - 1);
    const rightPart = whole - leftPart;
    return {
      skillId,
      level,
      mode: 'bond_bridge',
      op: 'bond_bridge',
      whole,
      leftPart,
      answer: rightPart,
      emoji,
      prompt: `${leftPart} + ? = ${whole}`,
      spokenPrompt: `To build a bridge of ${whole}, we have ${leftPart}. Which number completes it?`,
      hintText: `Count up from ${leftPart} to reach ${whole}!`,
      choices: makeChoices(rightPart, 1, whole, 4),
    };
  }

  if (skillId === 'shapes') {
    const shapes = [
      { name: 'Circle', sides: 0, svg: '<circle cx="60" cy="60" r="46" fill="#ec4899" stroke="#9d174d" stroke-width="6"/>' },
      { name: 'Triangle', sides: 3, svg: '<polygon points="60,14 108,102 12,102" fill="#f59e0b" stroke="#b45309" stroke-width="6" stroke-linejoin="round"/>' },
      { name: 'Square', sides: 4, svg: '<rect x="18" y="18" width="84" height="84" rx="8" fill="#10b981" stroke="#065f46" stroke-width="6"/>' },
      { name: 'Rectangle', sides: 4, svg: '<rect x="8" y="30" width="104" height="60" rx="8" fill="#3b82f6" stroke="#1e40af" stroke-width="6"/>' },
      { name: 'Pentagon', sides: 5, svg: '<polygon points="60,12 108,46 90,104 30,104 12,46" fill="#a855f7" stroke="#6b21a8" stroke-width="6" stroke-linejoin="round"/>' },
      { name: 'Hexagon', sides: 6, svg: '<polygon points="36,16 84,16 108,60 84,104 36,104 12,60" fill="#14b8a6" stroke="#0f766e" stroke-width="6" stroke-linejoin="round"/>' },
    ];
    const target = pick(shapes);
    if (level === 1) {
      const others = shapes.filter((s) => s.name !== target.name).sort(() => Math.random() - 0.5).slice(0, 3);
      const choices = [target.name, ...others.map((o) => o.name)].sort(() => Math.random() - 0.5);
      return {
        skillId,
        level,
        mode: 'shapes',
        op: 'shapes',
        shapeSvg: target.svg,
        answer: target.name,
        prompt: 'What shape is this?',
        spokenPrompt: 'Look at this bright shape! What is its name?',
        hintText: target.sides === 0 ? 'It is round with zero corners!' : `Count the straight sides — it has ${target.sides}!`,
        choices,
      };
    } else {
      const sideChoices = Array.from(new Set([target.sides, 0, 3, 4, 5, 6]))
        .filter((v) => v === target.sides || Math.random() < 0.7)
        .slice(0, 4);
      if (!sideChoices.includes(target.sides)) sideChoices[0] = target.sides;
      return {
        skillId,
        level,
        mode: 'shapes',
        op: 'shapes',
        shapeSvg: target.svg,
        answer: target.sides,
        prompt: 'How many sides?',
        spokenPrompt: `Count the straight sides on this ${target.name}! How many sides does it have?`,
        hintText: target.sides === 0 ? 'A circle is smooth all the way around — 0 straight sides!' : `Trace each straight edge around the ${target.name}!`,
        choices: sideChoices.sort((x, y) => x - y),
      };
    }
  }

  if (skillId === 'clock') {
    const hour = randInt(1, 12);
    const half = level >= 2 && Math.random() < 0.5;
    const label = half ? `${hour}:30` : `${hour}:00`;
    const distractors = new Set([label]);
    while (distractors.size < 4) {
      const h = randInt(1, 12);
      const m = half && Math.random() < 0.5 ? '30' : '00';
      distractors.add(`${h}:${m}`);
    }
    return {
      skillId,
      level,
      mode: 'clock',
      op: 'clock',
      hour,
      half,
      answer: label,
      prompt: 'What time is it?',
      spokenPrompt: 'Look at the little hand and the big hand! What time does the clock say?',
      hintText: half ? 'When the big hand points down to 6, it is half-past!' : 'When the big hand points straight up to 12, it is o-clock!',
      choices: Array.from(distractors).sort(() => Math.random() - 0.5),
    };
  }

  if (skillId === 'skip_count') {
    const step = level === 1 ? 2 : level === 2 ? 5 : 10;
    const startIdx = randInt(1, 3);
    const seq = [startIdx * step, (startIdx + 1) * step, (startIdx + 2) * step];
    const answer = (startIdx + 3) * step;
    const choices = makeChoices(answer, step, answer + step * 2, 4);
    return {
      skillId,
      level,
      mode: 'skip_count',
      op: 'skip_count',
      step,
      seq,
      answer,
      prompt: `${seq.join(', ')}, ?`,
      spokenPrompt: `Count by ${step}s! ${seq.join(', ')} — what number comes next?`,
      hintText: `Add ${step} more to ${seq[2]}!`,
      choices,
    };
  }

  if (skillId === 'patterns') {
    const pool = [...theme.itemEmojis];
    const a = pool[0];
    const b = pool[1];
    const c = pool[2];
    let pattern, nextItem;
    if (level === 1) {
      pattern = [a, b, a, b, a];
      nextItem = b;
    } else if (level === 2) {
      if (Math.random() < 0.5) {
        pattern = [a, a, b, a, a];
        nextItem = b;
      } else {
        pattern = [a, b, b, a, b];
        nextItem = b;
      }
    } else {
      pattern = [a, b, c, a, b];
      nextItem = c;
    }
    const choices = [a, b, c].sort(() => Math.random() - 0.5);
    return {
      skillId,
      level,
      mode: 'patterns',
      op: 'patterns',
      pattern,
      answer: nextItem,
      emoji: nextItem,
      prompt: 'What comes next?',
      spokenPrompt: 'Look at the pattern train! Which one comes next?',
      hintText: 'Say the pattern out loud to hear the rhythm!',
      choices,
    };
  }

  if (skillId === 'odd_even') {
    const maxN = level === 1 ? 10 : 16;
    const total = randInt(2, maxN);
    const isEven = total % 2 === 0;
    const answer = isEven ? 'Even' : 'Odd';
    return {
      skillId,
      level,
      mode: 'odd_even',
      op: 'odd_even',
      total,
      isEven,
      answer,
      emoji,
      prompt: `Is ${total} Even or Odd?`,
      spokenPrompt: `Look at the ${total} buddies! Do they all have a partner, or is one left alone?`,
      hintText: 'Check the rows! Two rows the same size means Even. One extra means Odd!',
      choices: ['Even', 'Odd'],
    };
  }

  if (skillId === 'ten_frame') {
    const startFilled = level === 1 ? 0 : randInt(2, 8);
    const targetTotal = level === 1 ? randInt(3, 10) : 10;
    const needed = targetTotal - startFilled;
    return {
      skillId,
      level,
      mode: 'ten_frame',
      op: 'ten_frame',
      startFilled,
      targetTotal,
      answer: needed,
      emoji,
      prompt: level === 1 ? `Fill ${targetTotal} spots!` : `${startFilled} + ? = 10`,
      spokenPrompt:
        level === 1
          ? `Tap the magic frame to fill ${targetTotal} ${theme.tokenName}!`
          : `We already have ${startFilled}. How many more to make 10?`,
      hintText:
        level === 1
          ? `Count out loud as you tap ${targetTotal} boxes!`
          : `Count the empty glowing boxes to reach 10!`,
      choices: makeChoices(needed, 1, 10, 4),
    };
  }

  // word_problems (personalized with Mom, Dad, Tsocha, Dog 2, and mascots!)
  const maxN = level === 1 ? 5 : level === 2 ? 8 : 10;
  const isAdd = Math.random() < 0.6;
  const a = isAdd ? randInt(2, maxN) : randInt(4, maxN + 3);
  const b = isAdd ? randInt(1, maxN) : randInt(1, Math.min(a - 1, 6));
  const answer = isAdd ? a + b : a - b;

  const storiesAdd = [
    {
      speaker: 'mom',
      avatar: 'assets/img/family_mom.png',
      text: `${mom} baked ${a} ${emoji} and ${dad} brought ${b} more. How many ${emoji} altogether?`,
    },
    {
      speaker: 'dog1',
      avatar: 'assets/img/family_lusi.png',
      text: `Lusi found ${a} treats and ${dog1} found ${b} more! How many treats do they have?`,
    },
    {
      speaker: 'dog1',
      avatar: 'assets/img/family_billi.png',
      text: `Billi found ${a} treats and Chaser found ${b} more! How many treats do the dogs have?`,
    },
    {
      speaker: 'mom',
      avatar: 'assets/img/family_helen.png',
      text: `Grandma Helen gave ${profile.name} ${a} ${emoji} and Grandpa Sasha gave ${b} more! How many in all?`,
    },
    {
      speaker: 'mom',
      avatar: 'assets/img/family_masha.png',
      text: `Aunt Masha sent ${a} ${emoji} from New Jersey, and cousins Lian and Danik added ${b} more! How many altogether?`,
    },
    {
      speaker: 'dad',
      avatar: 'assets/img/family_avi.png',
      text: `Uncle Avi brought ${a} ${emoji} and Aunt Anat brought ${b} more! How many are there now?`,
    },
    {
      speaker: 'mom',
      avatar: 'assets/img/family_rita.png',
      text: `Grandma Rita picked ${a} ${emoji} and ${dog1} found ${b} more! How many altogether?`,
    },
    {
      speaker: 'dad',
      avatar: 'assets/img/family_dad.png',
      text: `${dad} spotted ${a} ${emoji} in the garden and ${profile.name} found ${b} more! How many in all?`,
    },
    {
      speaker: theme.id === 'unicorn' ? 'unicorn' : 'dino',
      avatar: theme.mascotImage,
      text: `${theme.mascotName} collected ${a} ${emoji} and ${theme.friendName} gave ${b} more! How many now?`,
    },
  ];

  const storiesSub = [
    {
      speaker: 'dog2',
      avatar: 'assets/img/family_dog_2.png',
      text: `${dog2} had ${a} ${emoji}, and ${dog1} happily ate ${b} of them! How many are left?`,
    },
    {
      speaker: 'mom',
      avatar: 'assets/img/family_mom.png',
      text: `There were ${a} ${emoji} on the table. ${mom} shared ${b} with friends. How many are left?`,
    },
    {
      speaker: 'dad',
      avatar: 'assets/img/family_dad.png',
      text: `${dad} packed ${a} ${emoji} for our trip, and we ate ${b}! How many are still left?`,
    },
  ];

  const story = pick(isAdd ? storiesAdd : storiesSub);

  return {
    skillId: 'word_problems',
    level,
    mode: answer <= 12 && a <= 12 ? 'manipulatives' : 'bubbles',
    op: isAdd ? '+' : '-',
    a,
    b,
    answer,
    emoji,
    storyAvatar: story.avatar,
    storySpeaker: story.speaker,
    prompt: story.text,
    equationBridge: `${a} ${isAdd ? '+' : '−'} ${b} = ?`,
    spokenPrompt: story.text,
    hintText: isAdd ? `Put ${a} and ${b} together!` : `Start with ${a} and take away ${b}!`,
    choices: makeChoices(answer, answer >= 2 ? 1 : 0, Math.max(12, answer + 4), 4),
    visualGroups: [a, b],
  };
}

// Adaptive update after each answer
export function recordAttempt(profile, skillId, isCorrect, isFirstTry = true) {
  const s = profile.skills[skillId];
  if (!s) return { leveledUp: false };
  const def = SKILLS.find((k) => k.id === skillId);
  const maxLevel = def ? def.maxLevel : 3;

  if (isFirstTry || isCorrect) {
    s.attemptedTotal += 1;
  }
  profile.lastPlayedAt = new Date().toISOString();

  let leveledUp = false;

  if (isCorrect) {
    if (isFirstTry) {
      s.correctTotal += 1;
      s.streak += 1;
    }
    s.wrongStreak = 0;
    profile.totalSolved += 1;
    profile.currentStreak += 1;
    profile.bestStreak = Math.max(profile.bestStreak, profile.currentStreak);
    profile.stars += 1;

    // Gentle nudge up after 5 solid first-try correct answers in a row
    if (s.streak >= 5 && s.level < maxLevel) {
      s.level += 1;
      s.streak = 0;
      leveledUp = true;
      profile.stars += 2; // bonus stars on level-up!
    } else if (s.streak >= 5 && s.level === maxLevel) {
      s.mastered = true;
    }
  } else if (isFirstTry) {
    s.streak = 0;
    s.wrongStreak += 1;
    profile.currentStreak = 0;

    // Gently ease back only after struggling on 4 different questions in a row
    if (s.wrongStreak >= 4 && s.level > 1) {
      s.level -= 1;
      s.wrongStreak = 0;
    }
  }

  return { leveledUp, newLevel: s.level };
}
