# Running the publication copy

For local review run `python build.py`, open desktop/ui/index.html and select Load examples. Use fictional records. Account login, team rooms and cloud sync require separate configuration. The installation notes refer to a previously configured edition.

| Placeholder | Intended value |
| --- | --- |
| personal.example.invalid | Personal Supabase host |
| teams.example.invalid | Teams Supabase host |
| signin.example.invalid | Personal sign-in web host |
| review.example.invalid | Team web host |
| REPLACE_PERSONAL_PUBLIC_KEY | Personal publishable key |
| REPLACE_TEAMS_PUBLIC_KEY | Teams publishable key |

For a separate test deployment use an isolated copy. Review shared/, desktop/tauri.conf.json, teams-service/base.js and teams-service/online/ for these exact strings, including connection policies and login scripts. Replace only the six listed placeholders for the test deployment. Keep synthetic email domains unchanged. Keep the test harness in the unconfigured copy where it intercepts outbound requests.

Run `python build.py` again. Review both schema directories, supabase/ and teams-service/supabase/, and test account access boundaries in isolated infrastructure before accepting users. Check redirects, web origins and cache invalidation. Never put privileged backend credentials in client code. The source archive does not provision a working backend.
