# Local preview

1. Edit `dist/data/profile.json` for the bilingual biography, services, email and social links.
2. Edit `dist/data/projects.json` for the portfolio projects and their bilingual content.
3. After editing JSON, run `npm.cmd run local-index` from this project folder in Windows PowerShell. The `.cmd` launcher avoids PowerShell's script execution policy blocking `npm.ps1`.
4. Open the project root `index.html` in your browser. It works directly as a local file; no server or online preview is required.

Project images and the motion demo live in `dist/assets/`. The standalone file preview reads the latest JSON content embedded by `npm run local-index`.

Use `npm run dev` only if you prefer a local web server instead of opening the file.
