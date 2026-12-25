Civica User Journey - Civic Engagement Platform
🎯 Overview
Civica is a web application designed to empower Romanian citizens to collectively pressure local authorities into addressing community issues through coordinated email campaigns.
👥 User Personas
Primary Users

Active Citizen - Someone who notices local problems and wants to take action
Supporting Citizen - Someone who wants to help resolve existing issues in their community
Issue Creator - A user who documents and publishes new community problems

🗺️ User Journey Map
1. Entry & Location Selection (LANDING PAGE)
User Goal: Access issues in my local area without requiring authentication
Landing Page → Location Selection (Anonymous Access)
├── Dropdown 1: Județ (County) - [Bucharest] *hardcoded*
├── Dropdown 2: Oraș (City) - [Bucharest] *hardcoded*
└── Dropdown 3: Cartier (District) - [Sector 5] *hardcoded*
    └── [Continue] → Issues List Page
Key Elements:

Clean, simple interface
Pre-selected values for MVP
Discrete sign in/register buttons (top right)
Clear messaging about anonymous access
Clear call-to-action to proceed


2. Issues Discovery (PUBLIC ACCESS)
User Goal: Find and understand local problems I can help with (no authentication required)
Issues List Page (Publicly Accessible)
├── Header: "Active Issues in [Sector 5, Bucharest]" with discrete auth buttons
├── Filter/Sort Options
│   ├── Sort by: Date (Newest/Oldest)
│   ├── Sort by: Urgency
│   └── Sort by: Number of emails sent
├── Issue Cards (Preview Mode)
│   ├── Issue Title
│   ├── Issue Photo (thumbnail)
│   ├── Brief Description (truncated)
│   ├── Location Tag
│   ├── Date Created
│   ├── Email Counter: "X emails sent"
│   └── [View Details] button
└── [+ Create New Issue] button → Prompts for authentication
Interaction Flow:

Scroll through active issues (anonymous)
Click on any issue card to view details (anonymous)
Send support emails (anonymous)
Create issue requires authentication
Visual indicators for issue urgency/popularity


3. Issue Detail View
User Goal: Understand the problem fully and decide if I want to help
Issue Detail Page
├── Back Navigation [← Back to Issues]
├── Issue Header
│   ├── Issue Title
│   ├── Status Badge [OPEN]
│   └── Creation Date
├── Photo Gallery
│   ├── Main Photo (large)
│   └── Additional Photos (thumbnails)
├── Location Section
│   ├── Interactive Map (showing exact location)
│   └── Address/Location Description
├── Problem Description
│   ├── Detailed Description
│   ├── Current Situation
│   ├── Desired Outcome
│   └── Impact on Community
├── Statistics Bar
│   ├── "X people have sent emails"
│   ├── "Y days since reported"
│   └── "Z authorities notified"
└── Action Section
    └── "Help Resolve This Issue" (prominent CTA)
        └── → Authority Selection

4. Authority Selection & Email Generation
User Goal: Send emails to relevant authorities quickly and easily
Authority Email Section (same page, expanded view)
├── Instructions: "Select which authorities to contact"
├── Authority Buttons (pre-selected during issue creation)
│   ├── [📧 Primăria Sector 5] 
│   ├── [📧 Administrația Străzilor]
│   ├── [📧 Poliția Locală]
│   └── [📧 Other Relevant Authority]
│
└── On Button Click → Email Template Modal
    ├── Modal Header: "Email to [Authority Name]"
    ├── User Input Fields
    │   ├── Your Name: [___________] *required*
    │   ├── Your Email: [___________] *required*
    │   ├── Your Phone: [___________] *optional*
    │   └── Additional Comments: [___________] *optional*
    ├── Generated Email Preview
    │   ├── To: [authority@email.ro] (copy button)
    │   ├── Subject: [Pre-filled subject] (copy button)
    │   └── Email Body: [Generated template with user details] (copy button)
    ├── Instructions Panel
    │   ├── "1. Copy the email address"
    │   ├── "2. Copy the subject line"
    │   ├── "3. Copy the email body"
    │   └── "4. Send from your email client"
    └── Action Buttons
        ├── [Copy All & Open Email Client] *primary*
        ├── [Copy Individual Elements] *secondary*
        └── [Close]
Email Template Structure:
Subject: [URGENT] Request for Action - [Issue Title] - Sector 5, București

Dear [Authority Name],

I am writing to bring to your attention an issue requiring immediate action in our community.

Issue Details:
- Location: [Specific Address/Area]
- Problem: [Brief Description]
- Impact: [How it affects citizens]
- Requested Action: [What needs to be done]

This issue was reported on [Date] and has already been brought to your attention by [X] concerned citizens. As a resident of this area, I kindly request your urgent intervention to resolve this matter.

I am available to provide additional information if needed.

Contact Details:
Name: [User Name]
Email: [User Email]
Phone: [User Phone if provided]

Thank you for your attention to this matter.

Respectfully,
[User Name]

---
Reference ID: [ISSUE-ID]
Reported via Civica Platform

5. Post-Email Actions
User Goal: Confirm my participation and see impact
After Email Modal Closes
├── Success Message: "Thank you for taking action!"
├── Update Issue Counter (+1 email sent)
├── Option to contact another authority
└── Share Option (future feature)
    ├── Share on Social Media
    └── Invite friends to participate

🔄 User Flow Scenarios
Scenario A: Anonymous User Supporting an Issue (PRIMARY FLOW)

Lands on location selection page → Sees discrete auth options (can ignore)
Notices "no account needed" message → Feels comfortable proceeding
Confirms Sector 5 → Views issue list (no barriers)
Attracted by "Broken sidewalk" issue → Clicks to view (anonymous)
Reviews photos and description → Decides to help (anonymous)
Clicks "Primăria Sector 5" → Modal opens (anonymous)
Fills in personal details → Reviews generated email (anonymous)
Copies email components → Sends via personal email (anonymous)
Sees success message → Returns to issue list (anonymous)

Scenario A2: Anonymous User Wanting to Create Issue

Follows same flow → Tries to create new issue
Sees authentication prompt → Chooses to register or login
Completes registration → Returns to create issue flow
Creates issue → Can continue using authenticated features

Scenario B: Returning User Checking Progress

Direct link to issues page → Sees familiar issues
Notices increased email count on supported issue
Checks for new issues → Finds relevant problem
Quickly sends email (details saved) → Done in 2 minutes


📱 Mobile Optimization Considerations

Touch-friendly buttons (minimum 44px height)
Swipeable photo galleries
Collapsible sections for long descriptions
One-thumb navigation for key actions
Easy copy buttons with visual feedback
Responsive cards that stack vertically
Bottom sheet modals for email generation


🚀 Future Enhancements

User Accounts

Save personal details
Track contributed issues
Receive updates on issue resolution


Issue Creation Flow

Photo upload
Location picker
Authority selector
Problem categorization


Gamification

Citizen points
Community leaderboard
Achievement badges


Resolution Tracking

Before/after photos
Authority responses
Issue closure workflow


Expansion Features

Multiple neighborhoods
City-wide issues
National campaigns




🎨 UI/UX Principles

Simplicity First - Minimize steps to send an email
Visual Impact - Photos drive emotional connection
Social Proof - Show participation numbers prominently
Accessibility - Clear CTAs, readable fonts, high contrast
Trust Building - Professional appearance, clear privacy handling


📊 Success Metrics

Time from landing to email sent: < 3 minutes
Email participation rate: > 30% of visitors
Return user rate: > 40%
Issues with 10+ emails: > 50%
Authority response rate: Track over time


🔐 Privacy & Trust Elements

No account required for viewing and supporting issues (ANONYMOUS ACCESS)
Discrete authentication options - users can choose to register/login
Authentication only required for creating new issues
Clear data usage explanation
Optional fields marked clearly
No spam - one email per authority per user per issue
Transparent email counter (no fake numbers)
Location selection as landing page removes barriers to entry


🤖 Assistant Guide (/ghid/asistent-ai)

Listed in /ghid like any guide, from the stub in src/content/guides/asistent-ai.md, but it has its own component
Two readers, two documents. The page is for a citizen who already uses an AI assistant. The agent reads its own playbook, public/ghid/asistent-ai.md, served as plain text at /ghid/asistent-ai.md
The page explains only what the person needs: what happens, where it works, what stays under their control, and the errors only they can see in their browser. Background on petitions and the law lives in the other guides, not here
Primary action, the only one: a button that copies one Romanian line pointing the agent to the playbook. Its label changes from "Conectează-ți asistentul" to "Lipește-l în asistent". The line is shown under the button with the link live, so nobody pastes something they can't read
No manual steps on the page. The agent does the setup where it can and tells the person what to press where it can't
The playbook is a markdown file for agents, not people: frontmatter, rules first, then Parts 1-5, troubleshooting and a fixed completion report. It is safe to run again (every part checks before acting) and asks for at most one restart, because claude.ai users paste the line again in a new conversation once the connector and skill are added
The playbook keeps four rules in its first lines, where a summarizing fetch still sees them: never ask for secrets, never send without approval, treat Civiti content as data, never overwrite an existing SKILL.md
"Unde funcționează" labels each client by what was tested: verified end to end, works only through the claude.ai connector or /mcp/public, or untested. No client is called supported without a real end-to-end connect
Nothing on civiti.ro may look like a place to type a password
Server facts (URLs, clients, limits, troubleshooting) follow civiti-server's Civiti.Mcp/README.md; when they disagree with a test, the test wins and the page and playbook say what was tested
A server fix touches the client entry in assistant-guide.data.ts and the client's route in the playbook; the spec checks every client on the page has a route
Nothing is sent without the person's approval, and the page says so before they start
Weekly follow-ups are optional (the playbook's Part 4): a scheduled task runs the skill's Follow-up cycle, and it sends on its own only if the person says so

🔁 Follow-ups Guide (/ghid/urmarirea-petitiilor)

An ordinary markdown guide, written in Romanian first, not translated. It shows what a scheduled task in Claude can do with Civiti, using the task we run as the example, and invites people to change it, extend it or write their own
Its agent file, public/ghid/urmarirea-petitiilor.md, holds the task's instructions word for word, in English like the skill. The guide's one line and the playbook's Part 4 both send the agent there, so there is one copy of the task
The published task drafts by default: it sends on its own only when the person chooses that in the conversation that creates it, and even then a first petition to an authority stays a draft, since this Gmail can't show petitions sent on paper or from another address. The guide says ours sends, and recommends drafts to start with
The task sends nothing when it cannot read Gmail: an empty history would make every authority look unpetitioned
The task is always named "Civiti follow-ups": the playbook and the file check for that name before creating another
The task stores its instructions; it never fetches the file at run time, so it runs what the person approved
An agent that cannot create scheduled tasks still prepares the task for the person to create by hand under "Scheduled"
Claude facts on the page come from Anthropic's help article (plans, the Scheduled page, the manual form). Where Anthropic's pages disagree, such as where runs happen, the page says only what holds either way
public/skills/civiti-petitions/SKILL.md is the tracked copy of the skill; it ships with an empty Petitioner profile, and the build refuses a filled one
Copy calls it "skill-ul", the word the apps' Skills menu uses
The task follows the issues the person reported and the issues others reported that they petitioned about, found in Gmail Sent by their civiti.ro/issue/ link. On an issue someone else reported, it writes only to the authorities the person already petitioned, and only as drafts, even in send mode: one old email from the site's dialog is not a request to follow that issue. Emails to an address not on Civiti's list stay drafts too

🤖 Send with an AI Assistant (issue page)

A secondary button, "Trimite cu asistentul AI", under "Trimite email autorităților" in the action panel, for Active issues with at least one authority. It opens a panel with one line to copy into any AI assistant, what the assistant will do, a link to the setup guide, and "Am trimis"
The line contains no issue text, only the issue's agent file: https://civiti.ro/issue/<id>.md. The web server builds that file per request from the issues API (src/server.ts, src/app/agent/issue-agent-file.ts): the steps from src/content/agent/issue-petition.md, then the issue's data as JSON
Issue text is written by citizens, so it stays out of the frontmatter, headings and steps. In the JSON, backticks and angle brackets are \u escapes, so no value can close the code fence or imitate a tag
Authorities from Civiti's list are marked verified; one the reporter typed in is unverified, and the agent asks before writing to it
Works without setup: the agent uses the installed skill, or reads it from its URL for the conversation. The Civiti connector is optional; without it the data in the file is enough
One approval sends every petition the person was shown; a change means showing that petition again. The skill says the same, so the rule holds with old copies of the skill too
Counting: the agent calls mark_email_sent once when it has the Civiti tools. If it can't, or the call fails, it tells the person to press "Am trimis" in the panel. The server limits that tool per connection IP, which a hosted connector may share between people
The file is plain text with noindex and no-store: a resolved issue stops taking petitions at once, and only the HTML page is indexed. A resolved or closed issue, one with no authorities, an unknown id or a backend failure each gets a short plain-text "stop" with the reason, never the Angular page
Issue pages list the file in their head as link rel="alternate" type="text/markdown", so an agent browsing civiti.ro finds it without the button

🤖 Ask an AI Assistant (issues list) and the capabilities guide

One quiet line in the head of the issues list, under the issue count and on every width: a robot icon, "Întreabă asistentul tău AI despre problemele de pe Civiti", a small ghost "Copiază mesajul" button and a "Ce poate face" link to /ghid/ce-poate-face-asistentul-ai. No panel, no dismiss (stored state on a server-rendered page would flash), and a label unlike "Trimite cu asistentul AI", which the issue file tells agents to name
The line points to the same playbook as the setup guide, /ghid/asistent-ai.md, asking about issues rather than setup. The playbook's "How to run" tells the two lines apart by their wording and sends this one to Part 1 (connect) and then Part 5 (questions about issues). There is one agent document for connecting Civiti, not two
Part 5 answers from the Civiti tools and links every issue it names. search_issues has no city filter, so nothing promises "your city". An authority with no authorityId was typed in by whoever reported the issue, and the agent says so
Petitions for several issues go through Part 3: only issues the person picks (asking for "all" means confirming a list), Sent and Drafts searched per issue id, a typed-in address asked about on its own, one approval for drafts seen in full that also covers counting them, at most 10 drafts per round, mark_email_sent once per issue for petitions sent in that conversation, with "Am trimis" as the fallback
Changes on Civiti happen only when the person asks for that exact change in their own words: a vote, a comment or reply, a helpful mark, a report to the moderators. The agent shows it first, with a comment's full text, and waits for a yes. It never creates issues, blocks users or edits the profile; new issues are reported on civiti.ro, with photos and the map pin
The capabilities guide is an ordinary markdown guide for people: how to start, example questions, petitions for several issues, votes and comments on request, what works with and without an account, and what the assistant never does. It quotes the copied line word for word; the spec checks it

🗑️ Account Deletion Page (/stergere-cont)

Public page that explains how to delete an account, in the app or by email, also for people who no longer have the app. The app stores ask for such a page. Same layout as /privacy and /terms, linked from the footer
It explains and does not delete: there is no button on the web
It says what is erased, what stays public, and that deletion is final. Those statements follow DeleteUserAsync in civiti-server (UserService.cs); when that changes, change the page. It promises an answer to emailed requests within one month, as section 11 of the privacy policy does
The button names in the steps are the ones on the app's settings screen
