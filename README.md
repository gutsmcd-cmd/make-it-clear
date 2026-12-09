# Make It Clear (わかりやすく)

Rewrite hard text in plain words. 難しい文章を、やさしく言いかえる。

Paste text, share text into the app, or take/pick a photo of a flyer, letter or notice. A free online AI rewrites it:

- やさしく / Simpler
- 短くまとめる / Shorter summary
- 箇条書き / Bullet points
- 10歳にもわかるように / Explain like I'm 10
- ていねいに / Polite version
- 日本語⇄英語 / Translate Japanese ⇄ English (direction picked automatically)

How it works

- Rewriting: a free online AI ([Pollinations](https://pollinations.ai), no key). **Needs internet**: your text is sent to it to be rewritten. With no connection the app says so.
- Text in photos: [Tesseract.js](https://github.com/naptha/tesseract.js) Japanese + English, **on this device**. The web app downloads about 9 MB once; the Android APK (9.5 MB) has it built in, so photo reading works with no signal.
- English by default, with a 日本語 switch (your choice is remembered).
- Copy, share, and a history kept only on your device (IndexedDB).
- It's AI: it can make mistakes. Check the original for anything important.
- Free. No ads. No login. No API keys.

Part of the [free app family](https://gutsmcd-cmd.github.io/free-apps/). Tests without downloading the model: add `?mock` to the URL.

MIT licence.
