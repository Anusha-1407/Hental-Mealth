# Hental-Mealth
Dark Pattern Auditor
Exposing deceptive UI design before it costs you money,privacy or peace of mind.

Problem Statement:
E-commerce platforms and digital services increasingly rely on **Dark Patterns** manipulative UI/UX design choices that trick users into unintended action.Common actions include:
1. **Fake Urgency**-Countdown timers that reset on refresh to pressure rushed purchases.

2. **Baskets Sneaking**-Extra items or insurance silently added to the cart.
   
 3.**Forced Continuity**-Free trials that quietly convert into paid subscriptions with no clear opt out.

 4.**Pre Checked Boxes**-Consent toggles pre selected to opt users into things they never chose.

These patterns bypass truly informed consent. India's **CCPA Guidlines for Prevention and Regulation of Dark Patterns (2023)** now legally prohibit 13 such patterns and have already resulted in fines against platforms for hidden fees and default add ons.Yet **no consumer facing tool checks a webpage for these before a user clicks "Buy".**


Proposed Solution:
**The Dark Pattern Auditor** is a lightweight web tool that stands a page's content for manipulative UI design and wants the user before they interact with it.

**How It Works:**
1.**Scan**-User pastes a page's HTML/text, or picks a pre loaded demo site.
2.**Detect**-The engine checks the content against known dark pattern signatures.
3.**Deception Risk Score**-(0-100) is calculated from what is found.
4.**Report**-A clear summary shows exactly what was flagged and why.

Architecture and workflow :
1. User (Browser) Pastes HTML/text or picks a demo site.

                             ↓
   
2. Frontend (React) Sends input to backend for scanning
   
                             ↓
   
3. Backend (Node.js+Express) Recieves request, calls analysis engine
   <---------------------|
   
                             ↓                                                        |
4. Analysis Engine (Regex+Heuristics) Checks content against 5 dark pattern signatures.

                                                                                      |
                                                                                       
                             ↓
                                                                                      |    
5. Risk Scorer (Weighted scoring) Sums matched flags into a 0-100 score.

                                                                                      |
                             ↓
                                                                                      |
6. Report Rendered Back to user (Simple Summary for every flag and final score)
       
                             ↓--------------------------------------------------------|

**Deception Risk Score Formula**:
Each matched pattern adds weighted points, capped at 100:
| Pattern         | Weight |
|-----------------|--------|
|False Urgency    | +20    |
|Basket Sneaking  | +25    |
|Confirm Shaming  | +15    |
|Subscription Trap| +25    |
|Drip Pricing     | +15    |
|Nagging          | +10    |
|Roach Motel      | +25    |

**Risk Bands:** 0-39 Low, 40-69 Medium, 70-100 High


Tech Stack:
| Layer | Technology | Purpose |
|-------|-----------|----------|
| **Frontend**| React/HTML5/CSS3/JAVASCRIPT | Clean Dashboard for scan input and the flagged pattern report view |
|**Backend**| Node.js+Express | Light weight REST API-Recieves content, runs it through the rule engine, return results |
|**Analysis Engine**| Heuristic rules+Regex Pattern Matching | Detects urgency triggers, hidden clauses and deceptive layout structures |


Features/USP:
**Every flag ties back to the exact law it breaks.**
| Existing Dark Pattern Tools   | The Dark Pattern Auditor                                 |
|-------------------------------|----------------------------------------------------------|
| No flag layout tricks only    | It ties every flag to exact CCPA 2023 clause it violates |
| No link to any legal standard | Simple language "why this is deceptive" explanation      |
| No generic warnings           | Only one deception risk score to judge a page at a glance|


Future Score and Impact:
1. **Browser Extension Expansion** scale the web tool into a live extension that automatically highlights dark patterns as we browse, no copy-pasting needed
2. **Crowdsoured Reporting** let users submit newly discovered deceptive layouts, continuously growing the detction rule base beyond the initial 5 patterns

**Impact:** turning a legal guideline most consumers will never read into a one-click check so anyone not just a lawyer, can spot when they are being manipulated online.
