# Inventario negozio

App per il telefono: cerca un prodotto e vedi quantità, prezzo e totale. Puoi modificare i dati, leggere le pagine scritte a mano con la fotocamera ed esportare tutto in Excel.

## Installarla

1. Apri l'indirizzo dell'app dal telefono.
2. **Android (Chrome):** menu ⋮, poi "Aggiungi a schermata Home" o "Installa app".
3. **iPhone (Safari):** pulsante Condividi, poi "Aggiungi alla schermata Home".

## Caricare i prodotti

Tocca **Importa Excel** e scegli il file con le colonne `Articolo`, `Quantità`, `Prezzo unitario`, `Reparto`.

## Dove sono i dati

I prodotti restano solo sul telefono e non sono in questo repository. Non si sincronizzano tra dispositivi: usa **Scarica Excel** per farne una copia.

## Usare Claude

La lettura delle foto e le richieste a Claude usano la tua chiave API personale (a consumo, si crea su platform.claude.com). La chiave si inserisce nell'app, resta sul telefono e viene inviata solo ad Anthropic. **Non scriverla mai nei file di questo repository.**

## Componenti di terze parti

`xlsx.full.min.js`: SheetJS Community Edition 0.18.5, licenza Apache 2.0.
