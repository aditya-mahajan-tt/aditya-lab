# Portfolio review and recruiter journey

The review repeatedly raised information overload and technical language. It also suggested a smaller map, education on the homepage, a personal Earth and persistent chat. These are qualitative observations from one review. We have no measured recruiter conversion rate or evidence of how often each issue occurs.

## What comes first

| Priority | Recruiter question | Product decision | Evidence to look for |
| --- | --- | --- | --- |
| 1 | What does Aditya do, and where can I see it? | Keep the original cosmic web and flying ship. Place Aditya at the centre of four labelled destinations, including both BITS Pilani and Masters’ Union in Education. Expand in place to explore the remaining nodes. Show role, a product in use, and a direct case study link. Keep the résumé and contact in the header. | A first-time visitor can open a project, find the résumé and get to contact in 30 seconds on a phone. |
| 2 | What did he own and what changed? | Give each project a short problem, role and result or deliverable. Keep implementation details in a disclosure. | The visitor can describe Aditya’s contribution and name one supported result without opening technical details. |
| 3 | Was this a job, a solo build or a proposal? | Separate Work and Projects. Label team work, coursework, live products and early findings. | Visitors can distinguish Accordion from Mezzala and distinguish a recommendation from a measured result. |
| 4 | Who would I be working with? | Open About with product ownership at Turbotork. Explain the move from analytics to founding, then connect education, personal interests and current work. | The visitor can recall something personal and explain the career transition. |

## A continuous story for recruiters

The header stays visible throughout the flight effects and while scrolling. Home opens the map. The original headline shows 40+ clients and ₹30L+ in cumulative revenue over five months. The recommended order answers four different questions. Visitors arriving from a direct link can start anywhere.

| Chapter | Recruiter question | First piece of evidence | Connection |
| --- | --- | --- | --- |
| 01 Work | What did Aditya own? | At Accordion he tested subscriber retention. At Turbotork he built the first product and hired two engineers. | How does he decide what to build when he sets the brief? |
| 02 Projects | What has he tried independently? | Mezzala demonstrates a football question, ORBIT a daily planning problem, and Adda a test of demand. | Which choices did he make along the way? |
| 03 Lab Stations | How does he make decisions? | All six station links sit alongside one preview on desktop or below it on a phone. Examples include AI review and how the goSTOPS team chose an audience. | Where did he develop that approach? |
| 04 About | Who would I work with? | The move from analytics to founding, the BITS Pilani and Masters’ Union timeline, and the interests behind his projects. | Contact and the résumé are visible at every stage. |

The chapter list in `data/navigation.ts` determines header order, directory order, page captions and tour order. The highlighted chapter indicates the current section, with no assumptions about which pages someone has visited. The Home node precedes the four chapters. A small pulse travels along the connecting threads, while a green icon and double ring mark the actual location. The pulse can be paused from the menu and stays off when the visitor requests reduced motion. There is no timed navigation, scroll interception or second page directory below the scene.

An interview should test whether the labels alone explain the sequence. Ask a participant who opens Mezzala directly where they would look for a hiring decision, an AI workflow and education. Record the first click and any hesitation, then ask what they would remember about Aditya in a hiring discussion.

## Where each story belongs

The follow-up review identified two kinds of confusion. Visitors had to guess which navigation control would open a page, and they could not tell which artefacts were jobs, working products or proposals. Shortening the copy also removed useful visual evidence.

- **Home** introduces the person and four stories. The abstract figure opens About. Earth is the fallback for the figure and marks personal interests on About. The optional tour follows the story, while Expand map reveals all 16 destinations in the same scene.
- **Work** covers employed and founding roles. Keep the Turbotork case study here because its results describe Aditya’s responsibility at the company.
- **Projects** covers individual deliverables. The interactive strips show four products and ventures. A separate list shows four strategy studies. The gallery and previous and next links use the same sequence. ORBIT retains its existing URL at `/systems/orbit` so shared links keep working.
- **Skills** on the expanded map lead to evidence for each capability. **Experiments** collects early tests. Neither adds a second entry for a project. AI, product and business describe an item and can overlap.
- **Menu** is the complete directory. Portfolio covers the work, the person and contact. How I work includes direct links to the specific diagrams. Inside the lab covers experiments, build notes and exhibits. The command palette uses the same directory. Lab stations provide a visual way to explore the site and have no exclusive destinations.

## Paths worth testing

- **Product** — Start at Accordion, follow the link to Turbotork, and ask which customer problem drove the first product decision.
- **Entrepreneurship** — Start at Turbotork, then find Adda. Ask what each business sold and which period each revenue figure covers.
- **AI** — Start at Turbotork, open the AI workflow, then find ORBIT in Projects. Ask what each system delegates and what a human still decides.

Give each participant one of these roles without explaining the navigation. Time the first task above without offering hints. Then ask for a one-sentence account of the work, one piece of evidence and one unanswered question. Record wrong turns and whether the participant needed a prompt. Repeat on a small phone and Windows laptop. A browser test can prove reachability, while this test checks comprehension.

Ask participants to locate the strategy diagram without using Lab stations, explain how a strategy study differs from a product and return to the opening view from the expanded map. If the figure looks interactive, ask where they expect it to lead before they click.

After release, compare homepage visits with story_open by destination, Turbotork case study visits, resume_click and contact_click. These are event counts and can include repeat clicks. Use the task observations to interpret them. A correct first click followed by a confused explanation is a copy problem. Repeated wrong turns suggest a navigation problem.

## Evidence to add next

- Mezzala has two screenshots from the public tactics board at [mezzala.dev](https://mezzala.dev). Show one change in formation and its consequence in the planned explainer. Keep the screenshots available without video.
- ORBIT’s planned explainer should show one suggestion, the information used and the decision left to the person. Use a sanitised example without private calendar or message content.
- For Turbotork and Accordion, an approved redacted report could substantiate the reported outcomes. Include the date range, baseline and measurement method if available. Keep the current service-time graphic labelled as a comparison derived from the case study.
