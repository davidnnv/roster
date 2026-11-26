# Roster: веб-страница

Страницата е во React + three.js (Vite). За Render се објавува како **Static Site**.

## Објавување на Render

Render објавува од GitHub, па прво страницата оди на GitHub.

1. На github.com: **New repository**, име `roster-website`, Private, без README. Create.
2. На страницата на новото репо: **uploading an existing file**. Повлечи ги ВО ПРОЗОРЕЦОТ сите фајлови и папки од оваа папка
   (`src`, `public`, `index.html`, `package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig.json`, `render.yaml`, `.gitignore`).
   Не ги влечи `node_modules`, `dist` и `dist-single` ако ги има. Commit changes.
3. На dashboard.render.com: **New → Static Site** → избери го репото `roster-website`.
   - Build Command: `npm install && npm run build`
   - Publish Directory: `dist`
   - Create Static Site. За 1–2 минути страницата е на `roster-website.onrender.com`.
4. Кога ќе го купиш `roster.mk`: во Render → Settings → Custom Domains → Add `roster.mk` и `www.roster.mk`,
   па кај регистраторот на доменот внеси ги записите што ќе ти ги покаже Render.

Секоја промена: ги качуваш изменетите фајлови на GitHub, а Render сам ја објавува новата верзија.

## Локално (по желба)

`npm install`, па `npm run dev` и отвори ја адресата што ќе ја покаже.
