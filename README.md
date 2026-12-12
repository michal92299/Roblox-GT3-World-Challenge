# Roblox GT3 World Challenge: strona

## Publikacja na GitHub Pages
1. Utwórz repozytorium na GitHub (na darmowym planie musi być publiczne).
2. W **Settings → Pages → Source** wybierz **GitHub Actions**.
3. W folderze projektu uruchom:

       git init -b main
       git add .
       git commit -m "Strona GT3"
       git remote add origin https://github.com/TWOJ_LOGIN/TWOJE_REPO.git
       git push -u origin main

4. Postęp zobaczysz w zakładce **Actions**. Adres strony pojawi się przy kroku `deploy`.

Folder `.github` jest ukryty. Przy przeciąganiu plików w przeglądarce łatwo go pominąć.

## Edycja
Linki do gry i Discorda, tory i klasy zmienisz w `site.config.json`.
Tory, opisy i zasady są przykładowe, więc dopasuj je do swojej gry.

## Podgląd lokalny (Node.js)
    node build.mjs
Następnie otwórz `dist/index.html`.
