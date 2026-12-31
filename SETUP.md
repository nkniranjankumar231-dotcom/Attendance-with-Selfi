# Setup Guide (Hindi)

## 1. Supabase project बनाएँ
1. https://supabase.com/ खोलें और account बनाएँ / login करें.
2. New project चुनें, organization और project name दें.
3. Database password सुरक्षित रखें.
4. Project तैयार होने पर Project Settings → API में जाएँ.
5. Project URL और anon/public key (या publishable key) कॉपी करें.

## 2. Database और Storage तैयार करें
1. Supabase Dashboard → SQL Editor खोलें.
2. `supabase_setup.sql` की पूरी सामग्री paste करके Run करें.
3. इससे `attendance` table, RLS policies और private `attendance-selfies` bucket बनेंगे.

## 3. Employee login बनाएँ
1. Authentication → Providers में Email provider enable करें.
2. Authentication → Users → Add user से employee email/password accounts बनाएँ.
3. Employee को login details सुरक्षित तरीके से दें. इस starter में public sign-up नहीं है.

## 4. Website config भरें
`app.js` में ये दो placeholders बदलें:
- `YOUR_SUPABASE_PROJECT_URL`
- `YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY`

केवल anon/publishable key इस्तेमाल करें. `service_role` या secret key कभी भी browser `app.js` में न डालें.

## 5. GitHub Pages पर deploy करें
1. GitHub पर नया repository बनाएँ.
2. `index.html`, `app.js`, `style.css`, `supabase_setup.sql`, `README.md`, `SETUP.md` और `.nojekyll` upload करें.
3. Repository → Settings → Pages में Deploy from a branch चुनें.
4. Branch `main`, folder `/ (root)` चुनकर Save करें.
5. GitHub Pages URL खुलने पर login करके test करें.

## 6. Test
- Mobile browser में website खोलें (HTTPS जरूरी है).
- Employee login करें.
- Employee name लिखें.
- Start Camera → Capture Selfie.
- Check In या Check Out दबाएँ.
- Browser camera और location permission माँगेगा.

## सीमाएँ और सुरक्षा
- इस version में admin dashboard नहीं है.
- Employee केवल अपना attendance record पढ़ सकता है; admin के लिए अलग secure role/backend policy बनानी होगी.
- Selfie private bucket में store होती है. इस starter में UI पर selfie gallery नहीं है.
- GPS accuracy device/network पर निर्भर है और GPS spoofing को browser अकेले नहीं रोक सकता.
- Browser camera capture biometric identity या liveness verification नहीं है.
- कर्मचारियों को स्पष्ट सूचना/consent दें और data retention अवधि तय करें.
- GitHub Pages static hosting है; secrets या service_role key इसमें कभी न रखें.
