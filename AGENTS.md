<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

Context:
- I was sent a mail by a recruiter (main contents are in ./docs/notes/brief.md) and a zip file was attached (zip is ./docs/fs-exercise-bundle_Full Stack.zip). - The raw unzipped version of zip file is in ./docs/fs-exercise-bundle/*.
- We'll be doing this assessment with express backend, not python, keeping the functionality exactly the same
- pwd: /Users/shahram/Developer/iaskshahram/Monika_Linkedin/assessment/fs-exercise-bundle

What I mean by:
**you**: you refers to the claude code agent doing the work
**I**: I means the developer who is instructing claude code agent
**client side or client**: client side or client means the nextjs frontend application
**server side**: server side means the backend express server

To do / goal: ["./docs/README.md", "./docs/fullstack-engineer-exercise.pdf", "./docs/notes/brief.md", "./docs/fullstack-engineer-exercise.md"] Complete the task as specified in the docs

Always use WebFetch, WebSearch, availabel MCPs and plugins for up to date docs and stratagies
Use npm as package manager
Always try the simple approach of doing the task focusing on simple approach
Always refer to the up to date docs of express, socketio and other libraries being used using context7 mcp or searching web for up to date information as per the library versions
Never run the dev server for frontend or backend, they are already running on respective ports
Make minimum use of useEffect and useRef where possible, instead rely on the determanistic effects like on change, on click etc.
use `zod` for all kind of validations. You may define validation and functions for validations in a specific folder to keep code good
As per the docs, we can skip adding a database and use in-memory. So we'll use in memory Map as database

Nextjs app:
- keep concerns separate. i.e use a src/dal/* (Data Access Layer) folder that keeps backend server communation api handling
- Never use em dashes or add uncessary comments
- dir: /Users/shahram/Developer/iaskshahram/Monika_Linkedin/assessment/fs-exercise-bundle
- use shadcn components for UI from @components/ui/*. Focus is the funcitonality with minimal UI

Backend server:
- backend server files live inside ./src/server/*
- We'll use express with typescript using tsc
- dir: /Users/shahram/Developer/iaskshahram/Monika_Linkedin/assessment/fs-exercise-bundle/src/server/
- Keep modules separate like middelwares in middlewares.ts, routes, controllers, jobs, utils, and more
- define proper success and error structures and types to make responses determanistic