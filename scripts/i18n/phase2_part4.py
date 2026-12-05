# Phase 2 legal page drafts (for a lawyer to review). Lists of {h, p} sections.
S = lambda h, p: {"h": h, "p": p}
P = {
 "legal": {
  "privacy": {
   "title": ("Privacy policy", "গোপনীয়তা নীতি"),
   "intro": ("How DrishtiNet collects and uses personal information.", "দৃষ্টিনেট কীভাবে ব্যক্তিগত তথ্য সংগ্রহ ও ব্যবহার করে।"),
   "sections": [
    S(("What we collect", "আমরা যা সংগ্রহ করি"), ("Only what you type into our forms (for example your name, mobile number, area, and a short note), and, if you sign in, your phone number or Google account email. We do not ask for your NID or medical records.", "শুধু আপনি আমাদের ফর্মে যা লেখেন (যেমন নাম, মোবাইল নম্বর, এলাকা ও ছোট নোট), এবং সাইন ইন করলে আপনার ফোন নম্বর বা গুগল অ্যাকাউন্টের ইমেইল। আমরা এনআইডি বা চিকিৎসার কাগজ চাই না।")),
    S(("Why we use it", "কেন ব্যবহার করি"), ("To pass appointment requests to the shop you chose, to register you for a camp, and to reply to your enquiry.", "আপনার বেছে নেওয়া দোকানে সিরিয়ালের অনুরোধ পৌঁছাতে, শিবিরে নিবন্ধন করতে এবং আপনার অনুসন্ধানের উত্তর দিতে।")),
    S(("Who can see it", "কে দেখতে পারে"), ("An appointment request is seen by that shop and our team. Camp registrations and enquiries are seen only by our team. We do not sell your information.", "সিরিয়ালের অনুরোধ সংশ্লিষ্ট দোকান ও আমাদের টিম দেখতে পারে। শিবিরের নিবন্ধন ও অনুসন্ধান শুধু আমাদের টিম দেখে। আমরা আপনার তথ্য বিক্রি করি না।")),
    S(("Where it is stored", "কোথায় রাখা হয়"), ("We use Google Firebase. Data may be stored on servers outside Bangladesh.", "আমরা গুগল ফায়ারবেস ব্যবহার করি। তথ্য বাংলাদেশের বাইরের সার্ভারে রাখা হতে পারে।")),
    S(("How long we keep it", "কতদিন রাখি"), ("[TO BE DECIDED] We keep form submissions only as long as needed and delete them after that period.", "[নির্ধারণ করা হবে] ফর্মের তথ্য যতদিন প্রয়োজন ততদিন রাখা হয়, তারপর মুছে ফেলা হয়।")),
    S(("Your choices", "আপনার অধিকার"), ("Contact us to see, correct or delete the information you gave us.", "আপনার দেওয়া তথ্য দেখতে, সংশোধন করতে বা মুছতে আমাদের সঙ্গে যোগাযোগ করুন।")),
    S(("Storage on your device", "আপনার ডিভাইসে সংরক্ষণ"), ("We remember your language, text size and contrast choices, and keep you signed in, using your browser's storage. We do not use advertising trackers.", "ভাষা, লেখার আকার ও কনট্রাস্টের পছন্দ মনে রাখতে এবং সাইন ইন রাখতে আমরা আপনার ব্রাউজারের স্টোরেজ ব্যবহার করি। আমরা কোনো বিজ্ঞাপন ট্র্যাকার ব্যবহার করি না।")),
   ],
  },
  "terms": {
   "title": ("Terms of use", "ব্যবহারের শর্তাবলি"),
   "intro": ("The rules for using DrishtiNet, for visitors and partner shops.", "দর্শক ও পার্টনার দোকানের জন্য দৃষ্টিনেট ব্যবহারের নিয়ম।"),
   "sections": [
    S(("Using the site", "সাইট ব্যবহার"), ("You may use DrishtiNet to find eye shops, learn about eye health and contact us. Please give true information in forms.", "চশমার দোকান খুঁজতে, চোখের যত্ন সম্পর্কে জানতে ও আমাদের সঙ্গে যোগাযোগ করতে দৃষ্টিনেট ব্যবহার করতে পারেন। ফর্মে সঠিক তথ্য দিন।")),
    S(("Shop information", "দোকানের তথ্য"), ("Shop details, prices and doctor schedules are entered by the shops. We check partner shops, but we cannot guarantee every detail is up to date.", "দোকানের তথ্য, দাম ও ডাক্তারের সময়সূচি দোকানগুলো নিজেরা দেয়। আমরা পার্টনার দোকান যাচাই করি, তবে প্রতিটি তথ্য সর্বশেষ কিনা তার নিশ্চয়তা দিতে পারি না।")),
    S(("Partner shops", "পার্টনার দোকান"), ("Partner shops agree to keep their information accurate, to list only qualified doctors with valid BMDC registration, and to the commission terms in the partner agreement [AGREEMENT TO BE DRAFTED].", "পার্টনার দোকান তথ্য সঠিক রাখতে, শুধু বৈধ বিএমডিসি নিবন্ধিত যোগ্য চিকিৎসকের নাম দিতে এবং পার্টনার চুক্তির কমিশনের শর্ত মানতে সম্মত [চুক্তি প্রণয়ন বাকি]।")),
    S(("Medical information", "চিকিৎসা-তথ্য"), ("Nothing on this site is a diagnosis or treatment plan. See our medical disclaimer.", "এই সাইটের কোনো কিছুই রোগ নির্ণয় বা চিকিৎসা পরিকল্পনা নয়। আমাদের চিকিৎসা-বিষয়ক সতর্কতা দেখুন।")),
    S(("Changes", "পরিবর্তন"), ("We may update these terms. The date at the top shows the latest version.", "আমরা এই শর্তাবলি হালনাগাদ করতে পারি। উপরের তারিখ সর্বশেষ সংস্করণ নির্দেশ করে।")),
    S(("Law", "প্রযোজ্য আইন"), ("These terms are governed by the laws of Bangladesh.", "এই শর্তাবলি বাংলাদেশের আইন দ্বারা পরিচালিত।")),
   ],
  },
  "disclaimer": {
   "title": ("Medical disclaimer", "চিকিৎসা-বিষয়ক সতর্কতা"),
   "intro": ("Please read this before using health information on DrishtiNet.", "দৃষ্টিনেটের স্বাস্থ্য-তথ্য ব্যবহারের আগে এটি পড়ুন।"),
   "sections": [
    S(("General information only", "শুধু সাধারণ তথ্য"), ("Articles and treatment pages give general information. They are not a diagnosis and do not replace an examination by a qualified eye doctor.", "লেখা ও চিকিৎসা-পেজে সাধারণ তথ্য দেওয়া হয়। এগুলো রোগ নির্ণয় নয় এবং যোগ্য চক্ষু চিকিৎসকের পরীক্ষার বিকল্প নয়।")),
    S(("Emergencies", "জরুরি অবস্থা"), ("Sudden loss of vision, a serious eye injury, chemicals in the eye or severe pain need urgent care: go to the nearest hospital straight away.", "হঠাৎ দৃষ্টি হারানো, চোখে গুরুতর আঘাত, চোখে রাসায়নিক পড়া বা তীব্র ব্যথায় জরুরি চিকিৎসা দরকার: দেরি না করে নিকটস্থ হাসপাতালে যান।")),
    S(("Visiting doctors", "ভিজিটিং ডাক্তার"), ("Doctors listed at partner shops are independent practitioners responsible for their own care. DrishtiNet does not provide medical treatment.", "পার্টনার দোকানে তালিকাভুক্ত চিকিৎসকরা স্বাধীন চিকিৎসক এবং নিজেদের চিকিৎসার জন্য নিজেরাই দায়ী। দৃষ্টিনেট চিকিৎসা দেয় না।")),
    S(("Research and the device", "গবেষণা ও যন্ত্র"), ("BD Eye-Doc and our eye-examination device are research work. The device is a prototype, not approved for clinical diagnosis.", "BD Eye-Doc ও আমাদের চোখ পরীক্ষার যন্ত্র গবেষণা কাজ। যন্ত্রটি একটি প্রোটোটাইপ, রোগ নির্ণয়ের জন্য অনুমোদিত নয়।")),
   ],
  },
 },
}
