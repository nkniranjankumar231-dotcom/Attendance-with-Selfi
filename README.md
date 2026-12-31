# Company Attendance

GitHub Pages पर deploy होने वाली employee attendance website.

## Features
- Supabase Email/Password login
- Front camera selfie capture
- GPS coordinates and accuracy capture
- Check-In / Check-Out
- Private Supabase Storage bucket
- Supabase Postgres attendance table with Row Level Security

## Required setup
1. Supabase project बनाएँ.
2. `supabase_setup.sql` को Supabase SQL Editor में चलाएँ.
3. Authentication में Email provider enable करें और employee accounts बनाएँ.
4. `app.js` में Project URL और anon/publishable key डालें.
5. GitHub repository में सभी files upload करें और GitHub Pages enable करें.

पूरी प्रक्रिया `SETUP.md` में है.

## Important
यह starter employee को अपना attendance record देखने और बनाने देता है. Admin dashboard शामिल नहीं है. GPS spoofing और fake camera input को यह browser-only app पूरी तरह रोक नहीं सकती. Production use से पहले consent, retention, admin access, server-side validation और audit requirements तय करें.
