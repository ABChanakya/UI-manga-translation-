# Utsushi Manga: front end

The web interface of Utsushi Manga (写し), a tool that translates manga page by page: it finds the
text, reads the Japanese, translates it, erases the original and letters the English back in.

This repository holds the front end only. The server that reads, translates, erases and letters is
not here, so on its own you get the sign-in screen and nothing behind it.

Use Utsushi Manga only on manga you have the right to translate: your own work, titles a publisher
has licensed to you, or works released for free reuse. It is not made for translating other people's
manga without their permission.

## What is in it

**Studio**, for the people doing the translation (sign-in needed):

- A library of series. Upload a chapter, follow its translation, publish it.
- A page editor. Move, resize and draw text boxes, change the English, retouch and erase.
- A review queue and a board that show what still needs a person.
- A glossary and a character list for each series.

**Reader**, for everyone else: published series, read by scrolling or page by page.

## Run it

You need Node.js 20 or later, and the Utsushi server running on `http://localhost:8000`.

```bash
npm install
```

```bash
npm run dev
```

The interface opens on `http://localhost:3000` and passes every `/api` request to the server.
Set `FASTAPI_URL` if the server is somewhere else, and `PORT` to use another port.

To build the files the server hands out, into `dist/`:

```bash
npm run build
```

To check the types:

```bash
npm run lint
```

## Built with

React 19, TypeScript, Vite, Tailwind CSS 4, React Router and Zustand.
