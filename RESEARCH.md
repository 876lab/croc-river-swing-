# Research notes

Each weekly run adds a dated section: what keeps players coming back to one-tap arcade games, how games like this make money, and how sponsors are handled. Each section lists its sources and says plainly when evidence is thin or mixed.

## 2026-12-07: starting point

- **Why Flappy Bird held players:** very short rounds with instant restart; one-tap controls learnt in seconds but hard to master; obvious goals with immediate feedback (flow); medals at score thresholds and a public scoreboard; sharing scores with friends.
- **Near-misses:** coming close but failing produces a stronger urge to keep playing than a clear loss (Larche et al., 2017, Journal of Gambling Studies, studying Candy Crush). Use honestly: show real closeness, never fake it.
- **Applied so far:** instant retry, medals, "So close!", goal nudges, leaderboard, ten zones as visual rewards, and gentle early levels (a common criticism of Flappy Bird was its brutal start).

Sources: theconversation.com/flappy-bird-and-the-eight-secrets-to-optimal-gameplay-25603 · time.com/6546 · doi.org/10.1007/s10899-016-9633-7 · gamedeveloper.com (A flappy case of a Flappy Bird)

## 2026-12-11: retention science, ad prices, sponsor and child-safety rules

### What keeps people playing

- **Benchmarks:** GameAnalytics' 2026 benchmarks cover 16,262 mobile games, each with at least 1,000 monthly players.
  - **Next-day return (D1):** the top quarter of games get just over 30%, and the top tenth about 40%. D1 fell in 2025.
  - **Day 7:** the median is under 4%.
  - **Day 30:** the median is under 1%.
  - **Sessions:** the best games run about 5-minute sessions, 5 or 6 times a day.
  - **Timing games:** an older GameAnalytics hypercasual snapshot (2021, best ~5% of games) put timing-based one-tap games at 44% D1, the best genre in it.
  - **Evidence:** moderate. It is a large sample, but from a vendor, with no split by genre in 2026.
  - **For us:** compare the stats page's "returning" numbers against these. A D1 near 30% would be good.
- **Leaderboards work like a hidden goal.** In a randomised experiment, a leaderboard pushed performance about as much as being handed a "difficult" goal (Landers, Bauer & Callan 2017, *Computers in Human Behavior*). People quietly aim for the next spot up.
  - **Evidence:** moderate. It was one lab task, not a game.
  - **For us:** show the score just above yours ("12 more to pass Kemar"), not only the top spot.
- **Goal-gradient effect.** People speed up as a reward gets close. A 12-stamp coffee card with 2 stamps already filled was finished faster than a blank 10-stamp card, though both needed 10 purchases (Kivetz, Urminsky & Zheng 2006, *Journal of Marketing Research*).
  - **Evidence:** strong, but from shopping, not games.
  - **For us:** progress bars that start part-filled, and "almost there" messages, which we already do.
- **Streaks help, but broken streaks can hurt.** Silverman & Barasch (*Journal of Consumer Research*, 7 studies, 4,000+ people) found:
  - 66% carried on with an intact streak versus 58% after a break.
  - Making the broken streak prominent made people quit more.
  - Letting people repair a streak softened that.
  - A 2026 randomised trial with about 60,000 children in Peru found weekly streak messages raised weekly use by 9.4 points, with no harm from broken streaks.
  - **Evidence:** moderate to strong.
  - **For us:** a gentle weekly streak ("play 4 of 7 days") with one free repair, never a "streak lost" message.

### Money: realistic numbers

- **Ad prices are low outside the US and Europe.** TopOn's H1 2025 report gives prices per 1,000 ads shown (eCPM) for casual iOS games in the US and Europe:
  - Rewarded video: about US$12.
  - Interstitial (full-screen ad between rounds): about US$10.
  - Android is lower.
  - Latin America and other emerging regions sit below one-third of top-tier prices.
  - Appodeal's Q4 2024 report agrees on the order: rewarded highest, banners lowest, iOS above Android.
  - **No Caribbean data was found.**
  - **For us:** 1,000 rewarded views from Jamaican players might earn only a few US dollars. Ads are small change until the audience is large or overseas.
- **How casual games earn (AppsFlyer, 2025–26):**
  - 47% of casual games earn from purchases only, 28% from ads only and 21% from both.
  - 79% of hypercasual games earn from ads only.
  - The share of installs that ever buy something within 30 days is about 6.5% in Latin America and 11% in North America. These are app averages, so a small web game will be lower.
- **Web portals:** GameDistribution reportedly pays developers 33% of ad revenue (€100 minimum payout) and Playgama 50% on its own network. These figures come from a Playgama blog post and could not be confirmed on GameDistribution's own terms page. CrazyGames and Poki notes from 2026-12-07 still stand.
- **Google's H5 Games Ads:** the documentation shows a rewarded ad type and one ad when the game loads. Its ad settings have no way to mark a game as child-directed, which matters given our young players (below).
- **Recommendation:** keep the Ko-fi tips. A cosmetic "Supporter pack" (exclusive skins, no gameplay edge) is the money idea most in line with our rules. Any rewarded ad stays opt-in ("watch to win your try back") and only once the owner decides.

### Sponsors, and ads where children may play

- **The US children's privacy law (COPPA) was amended:** it took effect June 23, 2025, and compliance has been required since April 22, 2026.
  - Sharing children's data with third parties for advertising now needs separate parental consent.
  - Written security and data-retention policies are required.
  - Ads chosen only by the page's content, with no profile of the player, remain allowed.
  - Recent fines: Genshin Impact's maker paid US$20M (Jan 2025) and Disney US$10M (Sep 2025).
- **FTC (US consumer regulator):** sponsor disclosures must be "clear and conspicuous". Its staff say young children often can't tell ads apart, and recommend keeping ads clearly separate from the game, labelled in words and pictures. A logo mixed into gameplay is the riskiest pattern.
- **App stores, if the game is ever packaged as an app:**
  - Apple (1.3, 5.1.4): no third-party ads or analytics in kids' apps; contextual ads only with human review.
  - Google Play Families: only certified ad SDKs, no interest-based ads, ads closable after 5 seconds. Direct sponsor deals are exempt from the SDK rule, but the ads must suit everyone.
- **Jamaica's Data Protection Act 2020:** a parent must consent for a minor, data controllers must register with the Information Commissioner, and ad IDs and cookies count as personal data. Collecting nothing personal (our current design) avoids most of this.
- **Local sponsors:** no documented case of a Jamaican brand sponsoring a small game, and no published prices. Digicel has backed local gaming events. Old figures for web-game sponsorship ranged from about US$500 (2012, non-exclusive) to US$25,000 (2010, a hit Flash game), but they are very dated. **Evidence is thin**, so start small:
  - a month-long "Presented by" deal with one local business (a patty shop, a juice bar, a phone repair shop);
  - a flat fee or trade (prizes for the weekly contest);
  - one labelled card on the results screen.
- **Recommendation:** treat the game as mixed-audience. Use one static "Sponsored" card shown outside play, using local image files, with no tracking pixels and no ad networks.

### iPhone haptics (for this run's build)

- iPhone Safari has never supported `navigator.vibrate` (caniuse).
- From iOS 17.4, flicking an `<input type="checkbox" switch>` gives a light tick. The ios-haptics library and forum reports say Apple blocked this in iOS 26.5, with mixed reports on iOS 27 betas.
- **Evidence:** thin (library docs and forum posts, nothing from Apple).
- **Built:** vibrate where available (Android), the switch tick on iPhone where it still works, and sound and screen-shake stay the main feedback.

Sources: gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game · gamedevreports.substack.com/p/gameanalytics-hypercasual-games-metrics · experts.umn.edu/en/publications/gamification-of-task-performance-with-leaderboards-a-goal-setting/ · business.columbia.edu/faculty/research/goal-gradient-hypothesis-resurrected-purchase-acceleration-illusionary-goal · knowledge.insead.edu/marketing/consumer-streaks-are-motivating-key-keeping-them-alive · ipr.northwestern.edu/documents/working-papers/2026/wp-26-05.pdf · mores.toponad.com/reports (TopOn Global Mobile Games Monetization Report 2025 H1) · appodeal.com/the-mobile-ecpm-report-updated-q4-2024-view · appsflyer.com/resources/reports/app-marketing-monetization-report · playgama.com/blog/business-faqs/poki-vs-crazygames-vs-gamedistribution-revenue-share · developers.google.com/ad-placement/apis · gamedeveloper.com (Steambirds revenue deals) · photonstorm.com (HTML5 game sponsorship market) · federalregister.gov/documents/2025/04/22/2025-05904 · davispolk.com (COPPA compliance obligations) · ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking · ftc.gov/business-guidance/blog/2023/09/sharpening-focus-blurred-advertising-aimed-kids · developer.apple.com/app-store/review/guidelines · support.google.com/googleplay/android-developer/answer/9283445 · support.google.com/googleplay/android-developer/answer/12918983 · chambers.com (Data Protection & Privacy 2026: Jamaica) · caniuse.com/mdn-api_navigator_vibrate · unpkg.com/ios-haptics@3.1.1/README.md · discuss.flarum.org/d/39406/17
