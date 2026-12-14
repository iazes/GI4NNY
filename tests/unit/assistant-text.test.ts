import { describe, expect, it } from 'vitest';
import { findPhrase, fold, normText, parseNumberWord, titleCase, tokenize } from '../../src/lib/assistant/text';
import { parseWhen } from '../../src/lib/assistant/when';

const nums = (s: string) => tokenize(s).filter((t) => t.num !== undefined).map((t) => t.num);

describe('fold', () => {
  it('lowercases and drops accents', () => {
    expect(fold('Giovedì È Perché')).toBe('giovedi e perche');
  });
});

describe('Italian number words', () => {
  it.each([
    ['uno', 1], ['tre', 3], ['dieci', 10], ['diciassette', 17], ['venti', 20], ['ventuno', 21], ['ventitré', 23],
    ['ventotto', 28], ['trentatré', 33], ['quarantacinque', 45], ['novantanove', 99], ['cento', 100],
    ['centoventi', 120], ['duecento', 200], ['seicento', 600], ['novecentonovanta', 990], ['mille', 1000],
    ['milleduecento', 1200], ['millequattrocentocinquanta', 1450], ['duemila', 2000], ['duemilatrecentottanta', 2380],
  ])('%s = %i', (word, n) => expect(parseNumberWord(word)).toBe(n));

  it.each(['settembre', 'ottobre', 'novembre', 'centro', 'una', 'un', 'trento', 'milano', 'ventilatore', 'duetre'])(
    '%s is not a number',
    (word) => expect(parseNumberWord(word)).toBeNull(),
  );

  it('joins numbers said as separate words', () => {
    expect(nums('mille duecento')).toEqual([1200]);
    expect(nums('cento venti per mille quattrocento cinquanta')).toEqual([120, 1450]);
    expect(nums('duemila cinquecento')).toEqual([2500]);
  });

  it('reads "uno e venti" as 1,20 and "e mezzo" as a half', () => {
    const t = tokenize('uno e venti per uno e quarantacinque');
    expect(normText(t)).toBe('1,20 per 1,45');
    expect(t[0]!.num).toBeCloseTo(1.2);
    expect(tokenize('settantotto e mezzo')[0]!.num).toBe(78.5);
  });

  it('keeps digits as said, with Italian separators', () => {
    expect(nums('1.200 per 1450')).toEqual([1200, 1450]);
    expect(nums('1,2 metri')).toEqual([1.2]);
    expect(nums('3331234567')).toEqual([3331234567]);
  });

  it('reads "un metro" but not "una finestra" as a number', () => {
    expect(normText(tokenize('un metro e venti'))).toBe('1,20 metri');
    expect(normText(tokenize('un metro e mezzo'))).toBe('1,5 metri');
    expect(normText(tokenize('una finestra'))).toBe('una finestra');
  });

  it('keeps the words as said for display', () => {
    const t = tokenize('Ricordami di chiamare il Vetraio');
    expect(t.map((x) => x.raw).join(' ')).toBe('Ricordami di chiamare il Vetraio');
  });
});

describe('findPhrase', () => {
  it('matches whole words only, accents and apostrophes ignored', () => {
    const t = tokenize("Cosa c'è da sistemare?");
    expect(findPhrase(t, "cosa c'è")).toEqual({ start: 0, length: 3 });
    expect(findPhrase(t, 'da sistemare')).toEqual({ start: 3, length: 2 });
    expect(findPhrase(tokenize('ricordami di chiamare'), 'chiama')).toBeNull();
  });
});

describe('titleCase', () => {
  it('capitalizes each word, apostrophes included', () => {
    expect(titleCase("mario d'angelo de santis")).toBe("Mario D'Angelo De Santis");
  });
});

describe('dates and times', () => {
  // Monday 14 December 2026, 10:00
  const now = new Date(2026, 11, 14, 10, 0);
  const when = (s: string) => {
    const w = parseWhen(tokenize(s), now);
    return { day: w.day && `${w.day.getDate()}/${w.day.getMonth() + 1}`, time: w.time && `${w.time.h}:${String(w.time.m).padStart(2, '0')}` };
  };

  it.each([
    ['oggi', '14/12', undefined],
    ['domani', '15/12', undefined],
    ['dopodomani', '16/12', undefined],
    ['giovedì', '17/12', undefined],
    ['lunedì', '21/12', undefined], // said on a Monday: next week
    ['domenica prossima', '20/12', undefined],
    ['il 18', '18/12', undefined],
    ['il 3', '3/1', undefined],
    ['5 gennaio', '5/1', undefined],
    ['tra 3 giorni', '17/12', undefined],
    ['fra una settimana', '21/12', undefined],
    ['domani alle nove', '15/12', '9:00'],
    ['domani alle 9', '15/12', '9:00'],
    ['giovedì alle nove e mezza', '17/12', '9:30'],
    ['giovedì alle nove e trenta', '17/12', '9:30'],
    ['alle 15 e 30', '14/12', '15:30'],
    ['alle 15:45', '14/12', '15:45'],
    ['alle tre', '14/12', '15:00'],
    ['alle tre di mattina', '15/12', '3:00'],
    ['alle 8 di sera', '14/12', '20:00'],
    ['alle 8', '15/12', '8:00'], // already past today: tomorrow
    ['domattina', '15/12', '8:00'],
    ['stasera', '14/12', '18:00'],
    ['alle 9 e un quarto', '15/12', '9:15'],
  ])('%s', (s, day, time) => {
    expect(when(s)).toEqual({ day, time });
  });

  it('does not read measures or quantities as times', () => {
    expect(when('2 finestre 120 per 145')).toEqual({ day: undefined, time: undefined });
  });
});
