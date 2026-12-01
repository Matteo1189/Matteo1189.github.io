# Portfolio video di Matteo Di Mattia

Il sito usa una copertina di *ASTRAL — The Power of Time* in apertura, tipografia a tutta scala e una palette grafite e lavanda. Le cinque copertine provengono dai video collegati nel PDF. Le schede nascono da un solo file di contenuti.

## Pubblicazione gratuita su GitHub Pages

1. Estrai `Portfolio-Matteo-Di-Mattia.zip`.
2. Accedi al tuo account GitHub gratuito e crea un repository pubblico chiamato `portfolio`.
3. Apri **Add file → Upload files**. Carica i file estratti e la cartella `assets` alla radice del repository. Controlla che `index.html` e `content.json` siano visibili nella schermata principale. Conferma con **Commit changes**.
4. Apri **Settings → Pages**. Sotto **Build and deployment**, seleziona **Deploy from a branch**, poi `main` e `/ (root)`. Premi **Save**.
5. Quando la pubblicazione è completata, nella stessa schermata troverai l’indirizzo pubblico. Avrà una forma simile a `https://NOMEUTENTE.github.io/portfolio/`. Aprilo in una finestra privata e verifica che le schede e i video siano accessibili senza account.

GitHub Free permette di usare Pages con repository pubblici e fornisce un indirizzo `github.io`. Questo sito presenta lavori e recapiti e non gestisce acquisti, pagamenti o servizi SaaS. I contenuti caricati nel repository pubblico sono visibili anche come file sorgente.

- [Creazione di un sito Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)
- [Configurazione della sorgente di pubblicazione](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Limiti e condizioni d’uso](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

## Aggiornare il portfolio mantenendo lo stesso link

1. Apri `editor.html` con un doppio clic dalla cartella estratta.
2. Importa `content.json`. Dopo la prima pubblicazione, scarica sempre la copia più recente dal repository.
3. Espandi un progetto per modificare titoli, testi, video e copertina. Usa **Sposta su** e **Sposta giù** per cambiare l’ordine. Deseleziona **Visibile nella galleria** per nascondere temporaneamente una scheda.
4. Premi **Esporta content.json**. Se il browser aggiunge un suffisso al nome del file, rinominalo `content.json`.
5. Carica il nuovo file nello stesso percorso del repository e conferma il commit. Pubblica nello stesso repository e mantieni invariato il suo nome per conservare lo stesso indirizzo.

L’editor esporta una copia locale. Il sito pubblico cambia dopo il caricamento del file sul repository e la nuova pubblicazione di Pages.

## Aggiungere un progetto

1. Nell’editor premi **Aggiungi progetto**. Compila titolo, sintesi e descrizioni in entrambe le lingue.
2. Seleziona un metodo produttivo se lo conosci. Puoi usare i temi `advertising`, `social`, `events`, `story`, `brand`, separati da virgole.
3. Aggiungi un URL YouTube pubblico o non in elenco con incorporamento abilitato. In alternativa usa un percorso come `assets/video.mp4` e seleziona **File video**. Imposta il formato effettivo.
4. Copia la copertina in `assets` e inserisci il percorso corrispondente, ad esempio `assets/nuovo-progetto.jpg`. Se hai una breve anteprima muta, copia anche quella in `assets` e inseriscine il percorso.
5. Carica i nuovi asset e il nuovo `content.json` nel repository. Verifica che le maiuscole e le minuscole nei nomi dei file corrispondano.

## Dati da completare

- Foto professionale per **Chi sono**. Inserisci il file in `assets` e imposta il percorso nel profilo dell’editor.
- WhatsApp e LinkedIn, se desideri aggiungerli. Email e telefono sono già disponibili.
- Se vuoi le anteprime al passaggio del mouse, brevi clip mute MP4 o WebM per ogni progetto. Le copertine sono già incluse.
- Metodo produttivo per **Emora Candle** e **Irene al parco**. Puoi aggiungere anno, crediti e informazioni sulle eventuali committenze quando disponibili.

## Anteprima dal sorgente

L’editor funziona direttamente da file. Per il sito sorgente, che legge il JSON via HTTP, avvia dalla cartella estratta `python -m http.server 8000` e apri `http://localhost:8000`. L’anteprima HTML autonoma consegnata a parte contiene invece i contenuti del giorno della consegna e si apre direttamente. Sul sito servito via HTTP o pubblicato su GitHub Pages, **Guarda il video** apre il player nella stessa finestra sia dal carosello sia dai dettagli. L’anteprima HTML autonoma mostra la copertina per i video YouTube, perché l’incorporamento può essere bloccato nell’anteprima di ChatGPT o da un file locale. Per provare la riproduzione, usa il sito servito via HTTP.
