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

## 2026-12-18: nearby goals on leaderboards, what ads really earn, a Jamaican sponsor precedent

### What keeps people playing

- **Show the next spot up, but keep the full board.** Two small experiments looked at this:
  - Lessel et al. (CHI PLAY 2022, about 100 people across 2 online studies) let people choose between the full board and a "nearby" board (you plus one above and one below). Choices split. People who picked the nearby board said it felt like less pressure. People *forced* onto it were less satisfied (2.8 vs 4.3 out of 5).
  - Na & Han (*Internet Research* 2023, 111 students) placed people near the top or the bottom of a board. Players near the bottom put in more effort round after round. Players near the top eased off. The share who chose to play extra rounds was about the same in both groups (59% vs 65%, not a real difference).
  - **Evidence:** thin to moderate. These were small lab tasks (image tagging), not games.
  - **For us:** keep the full board and add one line with the closest player ahead ("12 more to pass Kemar"). Give the leader a reason to keep going too ("You're #1 this week. Keep the lead!"). **Built this run.**
- **Near-misses: the evidence is mixed.** Larche et al. (2017) found near-misses in Candy Crush raised the urge to play. A controlled video-game experiment (Finserås et al., *Int. J. Mental Health and Addiction* 2021, 40 students, a cycling race lost by half a second vs ten seconds) found **no** extra urge to keep playing after a narrow loss.
  - **For us:** keep "So close!" honest (it only shows when it's true), but don't count on it to bring players back. Clear goals and friends on the board matter more.
- **Crossy Road** is a well-known one-tap hit. Its developer, Matt Hall, said in an interview:
  - next-day return was about 65% in early tests, and it was the main number they watched;
  - collectable characters drove sharing ("have you unlocked this one?");
  - they sold characters directly rather than coins, because that "felt more permanent".
  - **Evidence:** one developer's own account of one big hit.
  - **For us:** Mango's skins are the right kind of thing to show off and share. A share card that shows your skin would fit.

### Money: realistic numbers

- **Ads vs purchases depend on the country.** Sensor Tower's 2026 ad report covers 19 countries; its ad revenue figures are estimates built from price benchmarks.
  - Ad-supported games make up about 84% of mobile game downloads (May 2026).
  - Ads make up 55–70% of game revenue in India, Indonesia and Brazil. In-app purchases make up 77–90% in the US, Canada, South Korea and Japan.
  - Hypercasual and casual games each take about 40% of ad revenue.
  - The biggest ad networks are AppLovin (36%) and AdMob (29%).
  - **No Caribbean figures.** Jamaica is probably closer to the "ads-led" pattern, but that is our guess.
- **Crossy Road** made US$10 million in its first 90 days, over US$6 million of it from video ads, mostly opt-in rewarded videos for free gifts (developer interview). It was a global top-chart hit, so treat these figures as an upper limit, not a forecast.
- **CrazyGames' own ad guide** recommends:
  - one rewarded "Revive" button on the game-over screen, once per session;
  - short ads only at natural breaks (their SDK allows at most one every 3 minutes);
  - banners only on menus, never over play.
  - This matches our "watch an ad, get your try back" plan. Normal mode no longer has tries, though. So on CrazyGames the natural rewarded offer is "continue this run once", which ties in with the owner's open decision on a free save.
- **Wooga** said 80% of players used its rewarded videos in June's Journey. The figure is self-reported and the term isn't defined. **Treat it as weak.**
- **Recommendation (unchanged, a bit firmer):** the first money step that fits our rules is still a cosmetic supporter pack (exclusive skins). Crossy Road's "buy the character, not coins" is the model: a fixed price, no random rewards, no gameplay edge. Rewarded ads only on a portal such as CrazyGames, and only once the owner says go.

### Sponsors and rules

- **Jamaican brands already pay for gaming prizes.** Digicel's GameNation platform ran a FIFA 22 tournament in 2022 (with SportsMax; prizes were a PS5, an Xbox and a Switch; 162 entrants). In 2023, Digicel, Pizza Hut and SportsMax backed a 9-day Free Fire tournament (144 places) with cash prizes of J$100,000, J$50,000, J$30,000 and several of J$10,000.
  - **Evidence:** a promotional page, not a report. It does show that local telecoms and food brands treat gaming prizes as normal marketing.
  - **For us:** pitch a "Weekly Croc River contest presented by …" with a small prize, such as phone credit or a food voucher for the week's #1. The sponsor gets one labelled card and a mention in the WhatsApp contest post.
  - **Prize rules:** under-18 winners need a parent's OK; publish simple contest rules (who can enter, how the winner is picked, no purchase needed).
- **App store age checks (only if the game ever becomes an App Store app).** Texas's App Store Accountability Act (SB 2420) took effect on 4 June 2026, after a court of appeals paused an earlier block on it. The case is still in court.
  - Apple now checks ages for new Texas accounts and asks for a parent's consent before a minor downloads an app.
  - Developers must use Apple's Declared Age Range API, apply age limits themselves, and ask again after "significant changes".
  - Fines are up to US$10,000 per violation.
  - Other states are passing similar laws (we haven't checked their details).
  - **None of this applies to the web version.** It is a reason to stay a web game for now.
- **Children's privacy law (COPPA):** nothing new this week beyond the 2025 amendments noted on 2026-12-11. The FTC's Genshin Impact order also requires parental consent for loot-box purchases by under-16s. We have no loot boxes and never will.

Sources: umtl.cs.uni-saarland.de/paper_preprints/Lessel-AbsoluteOrRelative.pdf (Lessel et al., CHI PLAY 2022 EA) · emerald.com/insight/content/doi/10.1108/intr-12-2021-0897 (Na & Han 2023) · link.springer.com/article/10.1007/s11469-019-00070-9 (Finserås et al. 2021) · pocketgamer.biz/crossy-road-sharing-retention · trustedreviews.com/news/crossy-road-app-racks-up-10m-in-just-three-months-2931490 · gamedevreports.substack.com/p/sensor-tower-mobile-game-ad-monetization · docs.crazygames.com/resources/ad-monetization-guide · globalgamesforum.com/ctv/how-wooga-turned-rewarded-ads-into-an-80-engagement-machine · denis-obrien.com/latest-news/digicel-gamenation-promote-e-sports-in-the-caribbean · macrumors.com/2026/06/03/apple-app-store-texas-sb-2420 · ftc.gov/business-guidance/blog/2025/01/level-tips-businesses-ftcs-settlement-genshin-impact-developer-hoyoverse

## 2026-12-25: streak design, getting paid from Jamaica, new children's privacy actions

### What keeps people playing

- **A goal with a built-in "spare" works better than an easy or a hard goal.** Sharif & Shu (*Journal of Marketing Research* 2017) ran a month-long step challenge (270+ adults) where some people got a few allowed skips ("emergency reserves").
  - The reserve groups reached their goal up to 40% more often than people with an easy goal or a hard goal.
  - After missing a day, 55% of people with weekly skips got back on track the next day, against 47% with monthly skips, 44% with an easy goal and 37% with a hard goal.
  - **Evidence:** moderate (randomised, but adults and a modest sample).
  - **For us:** this is the banana shield. A hard-ish goal (4 days) with one weekly spare (3 days still keeps the streak) matches the best-performing design. **Built this run.**
- **Flexible days beat fixed days.** Beshears, Milkman et al. (*Management Science* 2021, 2,508 Google employees) paid people for gym visits. Paying for a visit on any day gave 0.19 more visits a week than paying only within a fixed time window. After the payments ended, the flexible groups were 12 points more likely to keep going weekly.
  - **Evidence:** strong for adult habits, but indirect for games.
  - **For us:** "any 4 of 7 days" instead of "every day".
- **Duolingo's own tests.** Letting learners hold 2 streak freezes instead of 1 raised daily users by 0.38%. Making a single lesson enough to keep the streak raised 14-day retention by 3.3% and the number of people on 7-day-plus streaks by over 40%.
  - **Evidence:** moderate. These are large tests, but Duolingo publishes no methods.
  - **For us:** keep the bar low (one caught vine counts the day), and give a spare.
- **Children's apps often use "lures".** Radesky et al. (*JAMA Network Open* 2022) coded the 133 apps that 160 children aged 3–5 used most. 65% used manipulative designs to keep children playing, such as daily-reward pressure, timers and characters urging them on. Children from lower-income homes saw more of them.
  - **Evidence:** moderate (peer-reviewed, exploratory).
  - **For us:** our streak never nags, has no timer, never says "streak lost" and gives no bigger reward for playing longer in a day. It is never sold and never tied to an ad.
- **GameAnalytics 2026 (16,262 mobile games)** adds that the top quarter of games keep 6–7% of players at day 7, and the median keeps about 0.7% at day 30. This is consistent with the 2026-12-11 notes.

### Money: realistic numbers

- **Browser games earn well per visit.** Nitro, an ad seller, studied 4.17 billion sessions (Jan–Jul 2026). Browser games earned 9.7% of its ad money from 4.1% of its sessions, the best per session of 8 site types, and US visits earned 57% more than average.
  - **Evidence:** thin to moderate. It is an ad seller's own report, read through a trade write-up.
- **Poki's State of Web Gaming 2026** (survey of 2,000 weekly web players in the US and UK, plus 400 developers): 37% play several times a day, 46% have quit a mobile game because it loaded slowly, and 62% later bought or downloaded a game they first tried on the web. It gives no revenue figures.
  - **For us:** fast loading matters. Our single-file game is a strength, so keep it small.
- **AppsFlyer 2026:** casual games earn about US$0.55 per player from ads by day 90 and US$1.34 from purchases. Paying players spend about US$7.26 on average. **Moderate** evidence (large data set, read through a summary).
- **Getting paid from Jamaica (checked on each company's own pages):**
  - **Stripe** doesn't support businesses in Jamaica.
  - **PayPal** lets Jamaican accounts send, receive and withdraw.
  - **Ko-fi** works with PayPal when Stripe isn't available. It takes 0% of one-time tips on the free plan, and 5% of shop sales and memberships. PayPal's own fees (about 3% plus US$0.30) come on top.
  - **Lemon Squeezy** lists Jamaica, but it no longer takes new sellers and closes on 31 March 2027. Avoid it.
  - **itch.io** pays out by PayPal or Payoneer ($5 minimum, a one-time $3 identity check). It withholds 30% US tax by default for non-US sellers. We could not confirm whether Jamaica's tax treaty lowers that.
  - **Recommendation:** the "Supporter pack" is most practical as a Ko-fi shop item paid through PayPal. Sell a fixed-price cosmetic (an exclusive skin) and deliver an unlock code. Ko-fi keeps 5%. No new accounts are needed beyond what the owner already has.

### Sponsors, and ads where children may play

- **FTC warning letters (22 December 2026).** The FTC warned four apps and sites that may be aimed at children. Their privacy notices didn't say how long data is kept, or how ID numbers (cookie IDs, IP addresses, device IDs) are used and kept away from behaviour-based ads. Fines can reach US$53,088 per violation. Several reports say the FTC and states also sued Roblox the same day; we didn't read the filing.
  - **Evidence:** strong (the FTC's own letter template, plus several news reports).
  - **For us:** we collect almost nothing. But the game does store a random device ID and sends anonymous play counts, and the leaderboard keeps names. A short, plain "What this game stores" note (what, why and how long) would cover exactly what these letters asked for. It is added to the backlog.
- **FTC age-check policy (February 2026):** the FTC won't pursue general-audience sites that collect data only to check a player's age, under set conditions. This is not needed by us today.
- **UK:** the privacy regulator (ICO) is reviewing 10 popular mobile games for default privacy settings and targeted ads. Its Children's Code covers any service UK children are likely to use, wherever the publisher is. The UK ad rules (ASA/CAP) say brand placements in games aimed at under-12s need a prominent label at the moment children see them.
  - **For us:** keep sponsor cards outside play, labelled "Sponsored", as planned.
- **Jamaica:** no law on children's online ads has been passed. In January 2026 the Broadcasting Commission proposed penalties for technology that harms children, with "safety by design", but gave no details or dates. **Evidence:** thin (a proposal only).
- **Local brands are active in gaming.** Red Bull, EA Sports and PlayStation ran university football-game qualifiers in Jamaica in October 2026. This adds to the Digicel, Pizza Hut and SportsMax prizes noted on 2026-12-18. **We still found no published prices for sponsoring a small game.**
  - **Recommendation:** price a "This week's River Cup presented by …" slot from the stats page's weekly player count. It could be a flat weekly fee or a prize, with one labelled card and no tracking.

Sources: anderson-review.ucla.edu/emergency-reserves (Sharif & Shu) · pmc.ncbi.nlm.nih.gov/articles/PMC8734590 (Beshears, Milkman et al. 2021) · blog.duolingo.com/how-duolingo-streak-builds-habit · blog.duolingo.com/improving-the-streak · pmc.ncbi.nlm.nih.gov/articles/PMC9206186 (Radesky et al. 2022) · gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game · ppc.land/browser-games-generate-9-7-of-nitro-network-earnings-on-4-1-of-sessions · poki.com/blog/state-of-web-gaming-report-2026 · gamedevreports.substack.com/p/appsflyer-app-monetization-in-2026 · stripe.com/global · developer.paypal.com/payouts/supported-features · help.ko-fi.com (Stripe availability; fees) · docs.lemonsqueezy.com/help/getting-started/supported-countries · itch.io/docs/creators/payments · ftc.gov/system/files/ftc_gov/pdf/coppa-notice-deficiencies-warning-letter-template.pdf · ppc.land/ftc-warns-four-firms-over-what-their-kids-privacy-notices-leave-out · ftc.gov (COPPA age verification policy statement, Feb 2026) · davispolk.com (COPPA obligations) · freeths.co.uk (ICO mobile games review 2026) · asa.org.uk/advice-online/recognising-ads-children.html · jamaica-gleaner.com/article/news/20260128 · caribbeannationalweekly.com (Red Bull Wings Cup Jamaica)
