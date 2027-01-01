# NEXUS AI user experience — V3

> **Product promise:** Upload your resume, see which job skills you can prove, and get a study plan.

This document is the product and copy reference for V3. The first implementation checkpoint is **Home and My Skills only**; seek product approval before implementing My Plan, Ask My Documents, Deep Analysis, or broader workspace and backend changes.

## User journey

1. **Arrive on Home.** Understand the promise, choose **Upload my resume** for a personal start or **Try the demo** to explore sample results.
2. **Add a resume to My workspace.** Support PDF, Markdown, and text files. Confirm that the file belongs to the user; if ownership is uncertain, warn clearly and let the user remove the document. Demo files and My workspace files must have separately identified provenance and never appear together in a personal score.
3. **Choose a target role.** Use readable role names. Personal role comparisons use only My workspace uploads; the demo route uses sample workspace evidence only.
4. **See strengths and gaps in My Skills.** Lead with a real-data count: **“Evidence in your documents for X of Y skills.”** Follow with the percentage as an explicitly estimated, secondary measure. Let users inspect the underlying supporting document and skill mention. Explain formulas in **How is this calculated?**
5. **Choose a study plan in My Plan.** Select a practical learning schedule and review a likely range, not statistical shorthand. Label calculated projections as plans, not outcomes.
6. **Ask about sources or explore further.** Ask My Documents answers questions with source citations; Deep Analysis is a separate, optional advanced experience. Neither is required for the first-run path.

### First-run progress and primary actions

The first-run sequence always has four visible steps, one current state, and one primary action at a time:

| Step | User sees | Primary action |
| --- | --- | --- |
| 1. Upload | Upload state, supported formats, and a clear personal-workspace label | **Upload my resume** |
| 2. Choose a role | A readable target-role selector | **Choose target role** |
| 3. Review skills | Actual strengths, missing evidence, and an honest count | **Review my skills** |
| 4. Choose a plan | A useful suggested schedule and learning tradeoffs | **Choose this plan** |

The indicator should reflect real progress, preserve navigation and backtracking, and never imply an upload or analysis succeeded before its request succeeds. **Try the demo** is a distinct alternative, never a step in or input to a personal results flow.

## Screen map

| Screen | Route | Job to be done | V3 navigation label |
| --- | --- | --- | --- |
| Home | `/` | Explain the product, start the four-step journey, and clearly distinguish sample data from personal uploads. | Home |
| My Skills | `/skills` | Review role skills, supporting personal-document evidence, missing evidence, and honest coverage counts. | My Skills |
| My Plan | `/simulate` | Compare and choose a practical plan for learning skill gaps. | My Plan |
| Ask My Documents | `/evidence` | Find answers in user-uploaded documents and inspect the cited source passages. | Ask My Documents |
| Deep Analysis | `/research` | Explore more advanced, optional document analysis. | Deep Analysis |

**Removed from navigation:** Design System. The existing route `/graph` is not a V3 destination; its useful role/skill content belongs under My Skills. Never expose implementation route names as labels.

### Workspace trust rules

- **My workspace** contains a user's own uploads, offers a visible remove action, and powers personal dashboard counts, skill evidence, document answers, and plans.
- **Demo workspace** is an explicitly separate, sample-only experience. Its banner stays visible throughout demo navigation. Selecting Try the demo must not route sample evidence into a personal dashboard, upload list, study score, document answer, or personal calculation.
- Identify seed/sample documents by reliable backend provenance or metadata, not a guessed filename prefix. The current frontend can temporarily filter known `sample_`/`jd_` names for display, but that alone is **not** an acceptable security, data integrity, or scoring boundary.
- Flag a possible different-person resume when there is an actual trustworthy identity signal; describe it as a possible mismatch, allow removal, and do not silently assert an identity. Do not claim identity matching exists until the backend verifies it.
- Calculate **X of Y** from the same selected workspace, target role, and real returned skill rows. Count distinct role skills having at least one eligible document-evidence link. Do not count sample files in My workspace.
- A mention is context, not proof of skill level. “No evidence yet” means no supporting mention was found in this workspace; it does not mean the user lacks the skill.

## Rewritten copy inventory

### Global navigation

- **NEXUS** — brand mark; remove internal release labels from the main navigation.
- Home
- My Skills
- My Plan
- Ask My Documents
- Deep Analysis
- Search
- Assistant
- Target role
- Skip to main content

Do not show **Design System**, “Command Center,” “Skill Atlas,” “Simulation Lab,” “Evidence Explorer,” “Research Room,” numbered plates, or implementation-focused service/connection status in the main navigation.

### Home

- **Eyebrow:** Your skills, backed by your own experience
- **Headline:** Upload your resume, see which job skills you can prove, and get a study plan.
- **Introduction:** NEXUS connects a role's skills to evidence in your documents, then helps you decide what to learn next. Your experience stays yours; unsupported claims stay visible as gaps.
- **Primary action:** Upload my resume
- **Secondary action:** Try the demo
- **Trust note:** This is a guide to your documented skills—not a prediction of whether you'll get hired.
- **Getting-started heading:** Four steps to a focused plan
- **Step 1:** Upload your resume
- **Step 2:** Choose a target role
- **Step 3:** See strengths and gaps
- **Step 4:** Choose a study plan
- **Section heading:** Your files, your evidence
- **Personal workspace heading:** My workspace — Your uploads only
- **Personal workspace description:** Only the files listed here count toward your personal skill evidence.
- **Empty personal workspace heading:** No personal files yet
- **Empty personal workspace description:** Upload your resume to start building your own evidence.
- **Demo workspace heading:** Explore with sample files
- **Demo workspace description:** See example skills and a sample plan before you add any files. Demo files never appear in My workspace or count toward your personal results.
- **Change role control:** Change role
- **Count format:** X of Y skills with document evidence

### Upload and document status

- **Success:** “[filename]” was added to My workspace.
- **Possible identity mismatch:** This resume may belong to someone else. Check the file before using it in your results.
- **Remove action:** Remove
- **Remove accessible label:** Remove [filename]
- **Remove confirmation:** “[filename]” was removed from My workspace.
- **Remove failure:** We couldn't remove that file.
- **Upload failure:** We couldn't upload that resume.
- **Formats:** PDF, Markdown, and text files.
- **Loading personal evidence:** Checking your documents against this role…

Identity mismatch is conditional, evidence-backed warning copy—not an assertion of identity. Do not show it unless a backend ownership signal actually supports the warning.

### My Skills

- **Workspace eyebrow:** MY WORKSPACE · YOUR UPLOADS / DEMO WORKSPACE · SAMPLE FILES
- **Page heading:** My Skills
- **Page introduction:** See what this role asks for, which skills your [own documents/sample documents] can support, and where more evidence or practice could help.
- **Personal workspace badge:** My workspace · my uploads only
- **Demo workspace badge:** Demo workspace · sample files only
- **Demo separation note:** These are example results from the demo workspace. They never use or change your personal uploads. Back to My workspace
- **Summary label:** Skills supported by your uploads / sample files
- **Lead with count:** Evidence in your documents for X of Y skills.
- **Demo count variant:** Sample documents mention X of Y skills.
- **Secondary metric:** The share is N% of this role's estimated skill coverage.
- **Gap count:** X skills need more evidence or practice.
- **Role selector:** Target role
- **Search:** Find a skill
- **Evidence row:** N sources / No evidence yet / N% supported
- **Evidence detail:** Evidence in your documents
- **Evidence caveat:** A document mention is useful context, not proof of ability by itself.
- **No-evidence detail:** No supporting document found for this skill yet. Add a relevant project or experience description, or choose it for your study plan.
- **No-evidence caveat:** A missing mention doesn't mean you don't have this skill.
- **Evidence action:** Ask about this evidence
- **Practice action:** Plan time to learn it
- **Empty search:** No skills match “[query]”. Try another search.
- **Primary plan action:** Build my plan
- **Sources action:** Ask my documents
- **Method disclosure:** How is this calculated?
- **Method explanation:** We compare the skills named for your selected role with skill mentions found in the documents shown in this workspace. The count tells you how many skills have at least one document link; the percentage is an estimate weighted by the role's skills. A document mention can support a skill without proving your level or experience. “No evidence yet” means we couldn't find a supporting mention, not that you lack the skill.
- **Personal provenance explanation:** Personal calculations use your uploads only. Demo files are kept separate.
- **Demo provenance explanation:** Demo calculations use sample files only.
- **Hiring disclaimer:** This is a guide to documented skills, not a prediction of hiring.

### Remaining screens — copy direction for approval, not yet implemented

- **My Plan title:** My Plan
- **My Plan description:** Choose a learning schedule that fits your time. Plans organize practice around skills this role values; they cannot guarantee a particular skill level or job outcome.
- **Schedule control:** Days per week / Hours per day
- **Projection label:** Likely range
- **Plan action:** Choose this plan
- **Plan success:** Your plan is ready. Track your practice and update it as you go.
- **Projection explanation:** How is this calculated?
- **Ask My Documents title:** Ask My Documents
- **Ask My Documents description:** Ask a question about the documents in this workspace and open the passages that support the answer.
- **Question field:** What would you like to find in your documents?
- **Question action:** Ask my documents
- **No source answer:** I couldn't find enough support for an answer in these documents. Try a more specific question.
- **Citation label:** Source passage
- **Deep Analysis title:** Deep Analysis
- **Deep Analysis description:** Explore an in-depth, source-grounded analysis of the documents in this workspace. Results are informational, not a prediction or professional advice.

## Language and interaction rules

- Lead with comprehensible counts; percentages, confidence labels, ranges, and methodological detail come afterwards.
- Say **likely range**, not `p10–p90` or percentile shorthand, in user-facing labels. Do not present statistical notation on Home, My Skills, or as a first-run cue.
- Remove **seeds**, file paths, **Plate 01**, **SSE**, chunk IDs, implementation terminology, and raw formulas from the primary interface. Only explain formulas behind the **How is this calculated?** disclosure.
- Keep one short hiring note: **“This is a guide to your documented skills—not a prediction of whether you'll get hired.”** Avoid repeated disclaimers in a single screen.
- Never turn document mentions or model estimates into the promise that a skill is proven. Describe a source as evidence that can support a skill.
- Distinguish a true error from an empty state, an estimated value, and a successful action. Keep keyboard focus visible and all actions keyboard-operable. Respect reduced motion.
- Don't silently change role, delete a resume, mix workspaces, or represent a demo result as personal.

## Delivery and approval boundary

The first design review contains the rewritten product copy, user journey, screen map, and clickable Home and My Skills screens. Stop for product approval before implementing the remaining screens or changing backend scoring, workspace storage, seed provenance, or identity-mismatch detection. Sample filename filtering in the initial frontend is display-only; a trusted scoring separation requires separately identified data in the backend.
