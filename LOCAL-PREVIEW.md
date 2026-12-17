# 本地修改和预览

1. 在 `dist/data/profile.json` 修改简介、邮箱和社交链接。社交链接填入自己的主页后，把该条的 `demo` 改为 `false`，页面才会显示。
2. 同一文件中的 `challenges` 是首页客户问题，`approach` 是设计步骤，`plans` 是合作方式。每个问题的 `project` 对应作品的 `slug`，`plan` 对应合作方式的 `id`。
3. 在 `dist/data/projects.json` 修改案例。用 `strategy` 写问题、需求假设、定位、验证方法和下一步，`summary` 写设计决策，`outcome` 写实际产出。概念项目保留 `demo: true`。更换耳机示例时也要在 `dist/i18n.js` 同步修改长期合作示例的中英文文案。
4. 在项目目录的 PowerShell 运行 `npm.cmd run check` 检查双语内容、项目关联和素材。再运行 `npm.cmd run local-index`，双击项目根目录的 `index.html` 或刷新已打开的本地页面。直接修改根目录的 HTML 会在下一次生成时被覆盖。

## Local preview

1. Edit `dist/data/profile.json` for the bilingual biography, services, email and social links.
2. Edit `dist/data/projects.json` for the portfolio projects and their bilingual content.
3. After editing JSON, run `npm.cmd run local-index` from this project folder in Windows PowerShell. The `.cmd` launcher avoids PowerShell's script execution policy blocking `npm.ps1`.
4. Open the project root `index.html` in your browser. It works directly as a local file; no server or online preview is required.

Project images and the motion demo live in `dist/assets/`. The standalone file preview reads the latest JSON content embedded by `npm run local-index`.

Use `npm run dev` only if you prefer a local web server instead of opening the file.
