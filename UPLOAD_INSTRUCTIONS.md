# Boulder Spanish Practice Trail — GitHub Pages upload

This is the complete updated website, including the Grammar section and the Regular verbs in the present tense module. The original lessons and bundled Spanish audio are included.

## Upload

1. Extract Boulder_Spanish_GitHub_Pages.zip on your computer.
2. Open your chosen GitHub repository. Use a dedicated repository for this website.
3. Choose Add file > Upload files. Upload the extracted files and the assets folder to the repository root, keeping the folder structure. index.html must be directly in the root, not inside another folder.
4. Commit the files. GitHub does not unpack ZIP files: upload the extracted contents, not the ZIP itself.
5. In Settings > Pages, choose Deploy from a branch, then main and /(root). Save.
6. Open the published URL shown by GitHub after deployment finishes.
7. Select Grammar in the sidebar. Its direct route is your published site URL followed by #/grammar.

There are 229 website files because the original lessons include bundled audio. If the browser uploader reports a file-count limit, upload in smaller batches while retaining assets/audio paths, or use GitHub Desktop to add and push the whole extracted folder in one commit. Each individual file is below GitHub's 25 MiB browser-upload limit.

For an existing repository already serving this website, replace the corresponding files while preserving any existing CNAME file and repository settings. The archive contains no CNAME and no deployment workflow that would overwrite your setup.

## Included

- index.html at the repository root; styles.css and grammar.css.
- All JavaScript modules, learning content, logo and bundled sample audio.
- .nojekyll to serve the static files directly. If your file manager hides it, the site uses no underscore-prefixed assets and can still be published via the standard branch source.
- No install or build step is needed.

## How the demo works

Answers, writing drafts and recordings stay in the visitor's browser. Existing progress on the ChatGPT-hosted site does not automatically transfer to the GitHub Pages domain. Teacher view demonstrates the same-browser workflow; it is not a shared classroom backend. Microphone capture needs HTTPS and browser permission; GitHub Pages supplies HTTPS.

The Grammar module includes original explanations, a 20-verb conjugator, six sentence builders, 55 practice items, a 12-question checkpoint, mistake review, flashcards and a printable revision sheet. Links to Boulder Spanish's free reference sheets are inside the module.

No ChatGPT sign-in gate is bundled in these static files. The audience of the GitHub Pages site is controlled separately by GitHub and its Pages settings.

## Reference documentation

- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository

Prepared 1 December 2026 from the published site source.
