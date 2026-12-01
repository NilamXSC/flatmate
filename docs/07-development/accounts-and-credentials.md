# Accounts, Demo Users and Admin Credentials

Audit performed on 1 Dec 2026 by inspecting the auth configuration, seed code (`src/lib/demo.server.ts`) and a read-only query of the Profiles table and platform users. **No accounts were created, modified or deleted for this document.**

## Key findings
1. **There are no passwords anywhere in Flatmate.** Sign-in is a one-time code emailed by Zite Auth, so no password can be documented.
2. **There is no admin account and no admin role** in the application code. Administrative work (verification review, reading reports, managing users) is done by **workspace editors** in the Zite editor and Database UI.
3. **Demo users are profiles, not login accounts.** The 28 demo profiles have `isDemo = true` and **no `owner`**, so nobody can sign in as them. They exist to be discovered, matched and chatted with.
4. **Registered accounts:** at audit time the platform had **1** signed-in user with **1** non-demo profile. Their identity is private personal data and is intentionally not listed.
5. No developer/test accounts or hard-coded credentials exist in the code.

## Account reference table
| Account type | Name | Username | Email | Password / login method | Access level |
|---|---|---|---|---|---|
| Administrator | *None configured in app* | - | - | Workspace editors sign in to the Zite editor with their own Zite account | Full database access (outside the app) |
| Registered member | *(private - 1 account)* | *(private)* | *(private)* | Email one-time code | User |
| Demo user | 28 demo profiles (below) | see below | none | **Cannot log in** (no owner, no email) | Demo data only |

## Demo profiles (verified from the database)
| Name | Username | City | Occupation |
|---|---|---|---|
| Ananya Rao | ananya_rao | Bengaluru | UX Designer |
| Rohan Mehta | rohan_mehta | Bengaluru | Software Engineer |
| Priya Nair | priya_nair | Pune | MBA Student |
| Arjun Singh | arjun_singh | Mumbai | Product Manager |
| Sneha Iyer | sneha_iyer | Bengaluru | Data Analyst |
| Kabir Khan | kabir_khan | Mumbai | Chef |
| Meera Joshi | meera_joshi | Pune | B.Tech Student |
| Vikram Reddy | vikram_reddy | Hyderabad | Consultant |
| Isha Kapoor | isha_kapoor | Delhi | Marketing Executive |
| Aditya Verma | aditya_verma | Bengaluru | Graduate Researcher |
| Zara Sheikh | zara_sheikh | Mumbai | Architect |
| Nikhil Das | nikhil_das | Kolkata | Sales Associate |
| Tanvi Shah | tanvi_shah | Ahmedabad | Content Writer |
| Siddharth Pillai | siddharth_pillai | Pune | DevOps Engineer |
| Kavya Menon | kavya_menon | Chennai | Doctor (Resident) |
| Rahul Gupta | rahul_gupta | Delhi | Chartered Accountant |
| Nilam Bora | nilam_bora | Guwahati | Software Trainee |
| Pranjal Kalita | pranjal_kalita | Guwahati | Bank PO |
| Bidisha Das | bidisha_das | Guwahati | M.Sc Student |
| Rituraj Baruah | rituraj_baruah | Guwahati | Freelance Photographer |
| Ankita Saikia | ankita_saikia | Guwahati | Nurse |
| Debojit Nath | debojit_nath | Guwahati | Civil Engineer |
| Moumita Sen | moumita_sen | Kolkata | Graphic Designer (Freelance) |
| Harsh Agarwal | harsh_agarwal | Noida | Data Science Intern |
| Simran Kaur | simran_kaur | Noida | HR Associate |
| Farhan Ali | farhan_ali | Hyderabad | Product Designer |
| Lakshmi Krishnan | lakshmi_krishnan | Chennai | Teacher |
| Yash Patil | yash_patil | Pune | B.Tech Student |

All demo profiles are fictional and labelled "Demo" in the UI. Portraits come from the RandomUser.me placeholder service.

## How to demo the app (no shared credentials needed)
1. Open the app and sign in with **your own** email; enter the emailed code.
2. Complete onboarding and publish. `seedDemoActivity` then runs once and gives you up to 9 demo matches with past conversations and up to 3 demo "liked you" entries, ranked by compatibility and city.
3. Like demo profiles in Discover - they like back automatically when the score is ≥ 62.
4. Message a demo match - a scripted reply arrives after 2.5-6 s with a typing indicator.

## How reviewers (admins) work
Open the workspace → Database → **Verifications** to change status / add reviewer notes, and **Reports** to read reports. People who can sign in are managed on the workspace Users page.
