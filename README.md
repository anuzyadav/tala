# Tala ताला

[![tests](https://github.com/anuzyadav/tala/actions/workflows/tests.yml/badge.svg)](https://github.com/anuzyadav/tala/actions/workflows/tests.yml)

What is your password made of? Tala shows it the way a guesser sees it: names, years, keyboard walks and swapped letters.

**[Cut a key](https://anuzyadav.github.io/tala/)**

[![Kathmandu@2081 drawn as a wooden key](preview.jpg)](https://anuzyadav.github.io/tala/)

Most sites ask for a capital, a number and a symbol. `Kathmandu@2081` has all three, and it is still a place, a mark and a year. Tala knows Nepali places, names and Bikram Sambat years, which many checkers miss.

## How it works

Everything is in [`tala.js`](tala.js), with no libraries:

1. **Find parts.** It looks for common passwords, names and words (also backwards, or with swaps such as `@` for `a`), keyboard walks, letters in order, dates, years and repeats.
2. **Price each part.** The 50th most common password costs 50 guesses. A date costs a few thousand. Unknown letters cost 10 each.
3. **Choose the cheapest cut.** Dynamic programming finds the way to split the password that needs the fewest guesses, because a clever guesser would use it.

The method follows Dan Wheeler's paper [zxcvbn: Low-Budget Password Strength Estimation](https://www.usenix.org/conference/usenixsecurity16/technical-sessions/presentation/wheeler). The code is written new.

New passphrases use the browser's secure random numbers, and each word is equally likely. They are judged as if the guesser has the same word list.

## What it cannot do

- It gives an estimate, not a promise. It has not been reviewed by an independent expert.
- It does not know your birthday, your pet or your last leaked password. A guesser might.
- English words outside its lists look stronger than they are.

Nothing you type leaves the page. The content security policy blocks connections, and there is no storage.

```
npm start   # then open http://localhost:8000
npm test
```

## Credits

- Common passwords, names and surnames: lists from [zxcvbn](https://github.com/dropbox/zxcvbn), MIT licence, Copyright (c) 2012-2016 Dan Wheeler and Dropbox, Inc. See `LICENSE-zxcvbn.txt`. Rude words were removed from the password list, so a few such passwords look stronger here than they are.
- Passphrase words: [EFF large wordlist](https://www.eff.org/dice), CC BY 4.0.
- Fonts: Teko, Hind by Indian Type Foundry, and IBM Plex Mono, SIL Open Font License 1.1.

Developed by [Anuz Yadav](https://www.instagram.com/anuzz_yadu/). MIT licence.
