<div align="center">

<img src="assets/icons/icon-192.png" width="96" alt="Kerovit Quotation Maker icon">

# Kerovit Quotation Maker

**Make a Kerovit quotation in a minute, in the company's own Excel format, and download it as Excel and PDF.**

[![Open the app](https://img.shields.io/badge/Open%20the%20app-heet6017.github.io-1F4E78)](https://heet6017.github.io/kerovit-quotation/)
![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8?logo=pwa&logoColor=white)
![Android](https://img.shields.io/badge/Android-app-3DDC84?logo=android&logoColor=white)
![No build step](https://img.shields.io/badge/build-none%20·%20vanilla%20JS-F7DF1E?logo=javascript&logoColor=black)
![AES-256-GCM](https://img.shields.io/badge/price%20list-AES--256--GCM%20encrypted-2EA44F)
![GitHub Pages](https://img.shields.io/badge/hosted%20on-GitHub%20Pages-222?logo=github)

</div>

---

## What it does

| | |
|---|---|
| 🔎 **Find products fast** | Search by product code or keywords. Every result shows its photo and MRP. |
| 🧾 **Build the quotation** | Choose the type (Retail, Special Approval, Project Supply) and a discount. Change the discount on any single line. |
| 📊 **Excel in the real format** | Fills the original template (`assets/template.xlsx`), so logos, header, colours and T&C stay exactly the same. |
| 📄 **PDF too** | One click gives a PDF copy for WhatsApp or email. |
| 🔄 **New price list? Upload the PDF** | The app reads it, shows every price change, and only saves after you confirm. |
| 📱 **Works like an app** | Install it on a PC or phone (PWA), or use the Android app, which opens full screen. |

## How it works

```mermaid
flowchart LR
  P[Password] -->|decrypts in the browser| D[(products.enc<br/>AES-256-GCM)]
  D --> S[Search + photos]
  S --> Q[Quotation lines<br/>type · discount]
  Q --> X[Excel<br/>from company template]
  Q --> F[PDF]
  N[New price-list PDF] -->|pdf.js| C[Review changes] --> D
```

Everything runs in the browser. There is no server and no build step: GitHub Pages serves the files as they are.

## Privacy

The price list is published **encrypted** (`data/products.enc`, AES-256-GCM, key derived from a password).
The app asks for the password once on each computer. Plain-text price data (`data/products.json`, `.csv`)
and the price-list PDFs are excluded by `.gitignore` and are never uploaded.

## Updating prices for everyone

1. In the app, open **Price List → Update price list from a new PDF**, check the changes, then press **Apply update**.
2. Open **Backup → Download for GitHub (encrypted)**.
3. In this repository, replace `data/products.enc` with the downloaded file (*Add file → Upload files*, then *Commit*).
   About a minute later, every computer gets the new prices.

## Rebuilding the database from the PDFs (developer)

```powershell
python -m pip install pymupdf cryptography
python tools/extract.py "D:\kervoit"     # -> data/products.json (private) + images/products/
python tools/merge_annexure.py "Aurum Jan 2027.pdf" "Jan 2027"   # newer Aurum lists with a price table at the end
python tools/encrypt_db.py               # asks for the password -> data/products.enc (publish this)
```

## Project structure

| Path | What it is |
|---|---|
| `index.html`, `css/`, `js/` | The app (no build step; runs on GitHub Pages) |
| `js/xlsx-export.js`, `js/pdf-export.js` | Excel and PDF output |
| `js/pricelist.js` | Reads new price-list PDFs in the browser (pdf.js) |
| `manifest.webmanifest`, `sw.js` | Installable app and offline cache |
| `app/` | Android app download page |
| `data/products.enc` | Encrypted product database |
| `images/products/` | Product photos |
| `assets/` | Excel template, logos, icons, Carlito font (metric-compatible with Calibri, SIL Open Font License) |
| `vendor/` | JSZip, jsPDF, pdf.js |
| `tools/` | Python extractor, encryption and version tools |

## Related

- [Heet6017.github.io](https://github.com/Heet6017/Heet6017.github.io): the small helper site that lets the Android app open full screen.

---

<sub>Kerovit and Kajaria are trademarks of their owners. This is an independent tool for making quotations.</sub>
