# Shop Management System — Complete Project

Ye aapka poora project hai (React 19 + Vite + Supabase), VS Code mein khol kar seedha chala saken.

## Kaise chalayen

1. Ye zip extract karein aur folder VS Code mein kholain.
2. Terminal kholain (VS Code mein: Terminal → New Terminal) aur likhein:
   ```
   npm install
   npm run dev
   ```
3. Terminal mein jo link aaye (usually `http://localhost:5173`) usay browser mein kholain.
4. Login apne Supabase Auth credentials se karein (jo email/password aapne Supabase dashboard mein bana rakha hai).

`.env` file mein aapka Supabase URL aur publishable key already daal diya hai — kuch change karne ki zarurat nahi (jab tak aap apna Supabase project na badlen).

## Naya kya add hua is version mein

- ✅ **Purchasing module** (`src/pages/Purchases.jsx`) — supplier se stock purchase record karna, stock automatically update hota hai
- ✅ **Accounts complete** (`src/pages/Accounts.jsx`) — Income Statement, Balance Sheet, Trial Balance ab real Supabase data se calculate hote hain
- ✅ **Stock improved** (`src/pages/Stock.jsx`) — closing stock value, total units, low-stock count cards
- ✅ **Missing files bana di** — `src/context/AuthContext.jsx` aur `src/lib/supabaseClient.js` (jo upload nahi ho payi thi)
- ✅ **Global CSS** (`src/styles/index.css`) — Invoices.jsx jo `className="btn-primary"`, `"card"`, `"table-container"`, `"badge"` use kar raha tha, unki styling ab define ho gayi hai
- ✅ **Reusable components** (`src/components/ui/`) — Button, Input, Modal, Table — inhe naye pages mein use kar sakte hain taake code repeat na ho

## Zaroori: Ek SQL migration chalani hai

Purchasing module ke liye ek naya table chahiye. Supabase Dashboard → SQL Editor mein jayein aur `supabase/purchasing_schema.sql` ka poora content paste kar ke Run karein.

## Jo files upload nahi ho saki (server-side abhi tak missing)

Ye files aapki taraf se upload nahi ho payi thi (empty aayi thi):
- `accountService.js`, `authService.js`, `customerService.js`, `invoiceService.js`, `productService.js`, `stockService.js`
- `forms.css`, `sidebar.css`, `tables.css`

Maine inki zarurat khatam kar di hai (Supabase calls directly pages ke andar hain, jaisa aapke Products/Customers/Invoices mein pehle se ho raha tha, aur missing CSS `src/styles/index.css` mein include kar di). **Agar in files mein aisi koi unique logic thi jo maine capture nahi ki, to unhe dobara upload kar dein, main check kar dunga.**

## Agla roadmap

1. Design ko poori tarah unify karna (abhi Products/Customers/Invoices purani inline-style hain, Purchases/Accounts/Stock nayi consistent style mein)
2. Settings ka color picker ko actually save karna Supabase mein (abhi sirf localStorage/CSS variable hai, refresh pe reset nahi hota lekin dusre browser/device pe nahi jayega)
3. Reports page ke placeholder buttons (Sales Report, Stock Report, Customer Ledger) ko functional banana
4. Invoice print/PDF export
5. Customer ledger detail page (har customer ka transaction history)

Bata dein agla kaunsa step chahiye.
