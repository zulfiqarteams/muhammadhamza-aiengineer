/* Knowledge base for the portfolio assistant.
   Each entry is one "passage" the chatbot can retrieve.
   - en / ur : the passage text in each language (the answer is shown in the chosen language)
   - kw      : extra search words (English, Roman Urdu and Urdu script) so people can ask in any style
   - section : which page section the source chip jumps to (home | about | portfolio | contact)
   - link    : optional extra link shown as a source chip
   To change an answer, edit the text here. No other file needs to change. */
window.HS_KB = [
  {
    id: "intro", section: "home", group: "overview",
    title: { en: "Introduction", ur: "تعارف" },
    en: "Muhammad Hamza Sajid is a Computer Science student focused on Python, machine learning and LLM-based applications. He builds end-to-end AI projects such as RAG chatbots, NLP classifiers and ML models served through APIs, and publishes them on GitHub with documentation.",
    ur: "محمد حمزہ ساجد کمپیوٹر سائنس کے طالب علم ہیں جن کی توجہ پائتھون، مشین لرننگ اور LLM پر مبنی ایپلیکیشنز پر ہے۔ وہ شروع سے آخر تک مکمل AI پروجیکٹس بناتے ہیں، جیسے RAG چیٹ بوٹ، NLP کلاسیفائر اور API کے ذریعے چلنے والے ML ماڈل، اور انہیں دستاویزات کے ساتھ GitHub پر شائع کرتے ہیں۔",
    kw: "who is about introduction intro profile bio summary overview describe kaun kon hai taaruf taruf tarruf تعارف کون حمزہ بارے طالب علم ai engineer student"
  },
  {
    id: "languages", section: "contact", group: "info",
    title: { en: "Languages", ur: "زبانیں" },
    en: "Hamza speaks Urdu (native) and English (fluent).",
    ur: "حمزہ اردو (مادری زبان) اور انگریزی (روانی سے) بولتے ہیں۔",
    kw: "languages language speak spoken urdu english fluent native bolte zabaan zubaan زبان زبانیں اردو انگریزی"
  },
  {
    id: "education", section: "about", group: "info",
    title: { en: "He is studying an Associate Degree Program (ADP) in Computer Science at the University of the Punjab, Lahore (through an affiliated college in Hafizabad), 2024 to 2026 (expected). CGPA: 3.29.", ur: "تعلیم" },
    en: "He is studying an Associate Degree Program (ADP) in Computer Science, which is ongoing, at Punjab University, Lahore (through an affiliated college in Hafizabad).",
    ur: "وہ یونیورسٹی آف دی پنجاب، لاہور سے کمپیوٹر سائنس میں ایسوسی ایٹ ڈگری پروگرام (ADP) کر رہے ہیں (۲۰۲۴ سے ۲۰۲۶ متوقع)، حافظ آباد کے ایک الحاق شدہ کالج کے ذریعے۔ CGPA: 3.29۔",
    kw: "cgpa gpa marks education study studying degree university college punjab lahore adp associate qualification qualifications school taleem taalim talim parhai parhta parhte parhai tareekh یونیورسٹی تعلیم تعلیمی پڑھائی پڑھتے ڈگری کالج قابلیت پنجاب لاہور"
  },
  {
    id: "skills", section: "about", group: "overview",
    title: { en: "Skills overview", ur: "مہارتوں کا خلاصہ" },
    en: "Languages: Python and basic SQL. ML and data: NumPy, Pandas, Matplotlib, Scikit-learn. LLM and NLP: prompt engineering, RAG, embeddings, ChromaDB/FAISS, Hugging Face Transformers. Backend and deployment: FastAPI, Streamlit, Docker, Git and GitHub. Ask about any group for more detail.",
    ur: "زبانیں: پائتھون اور بنیادی SQL۔ ML اور ڈیٹا: NumPy، Pandas، Matplotlib، Scikit-learn۔ LLM اور NLP: پرامپٹ انجینئرنگ، RAG، ایمبیڈنگز، ChromaDB/FAISS، Hugging Face Transformers۔ بیک اینڈ اور ڈیپلائمنٹ: FastAPI، Streamlit، Docker، Git اور GitHub۔ کسی بھی گروپ کے بارے میں مزید پوچھ سکتے ہیں۔",
    kw: "skills skill abilities expertise tech stack technologies technical tools know knows hunar hunr mahart maharat maharatein mehaarat مہارت مہارتیں ہنر ٹیکنالوجی ٹیکنالوجیز کیا آتا"
  },
  {
    id: "skills-lang", section: "about", group: "skill",
    title: { en: "Programming languages", ur: "پروگرامنگ زبانیں" },
    en: "Programming languages: Python (OOP, data structures and automation scripts) and basic SQL.",
    ur: "پروگرامنگ زبانیں: پائتھون (OOP، ڈیٹا اسٹرکچرز اور آٹومیشن اسکرپٹس) اور بنیادی SQL۔",
    kw: "python sql programming language languages coding code oop data structures automation scripts زبان زبانیں پائتھون پایتھون پائیتھن پروگرامنگ کوڈنگ"
  },
  {
    id: "skills-ml", section: "about", group: "skill",
    title: { en: "Machine learning and data", ur: "مشین لرننگ اور ڈیٹا" },
    en: "ML and data: NumPy, Pandas, Matplotlib, Scikit-learn, exploratory data analysis (EDA), feature engineering and model evaluation.",
    ur: "ML اور ڈیٹا: NumPy، Pandas، Matplotlib، Scikit-learn، ایکسپلوریٹری ڈیٹا اینالسس (EDA)، فیچر انجینئرنگ اور ماڈل کی جانچ (evaluation)۔",
    kw: "machine learning ml data numpy pandas matplotlib scikit sklearn eda feature engineering evaluation model models data science analysis مشین لرننگ ڈیٹا ماڈل"
  },
  {
    id: "skills-llm", section: "about", group: "skill",
    title: { en: "LLM and NLP", ur: "LLM اور NLP" },
    en: "LLM and NLP: prompt engineering, RAG, embeddings, vector databases (ChromaDB and FAISS), structured LLM outputs and Hugging Face Transformers.",
    ur: "LLM اور NLP: پرامپٹ انجینئرنگ، RAG، ایمبیڈنگز، ویکٹر ڈیٹابیس (ChromaDB اور FAISS)، ساختہ (structured) LLM آؤٹ پٹ اور Hugging Face Transformers۔",
    kw: "llm llms nlp prompt prompting engineering rag embeddings embedding vector database chromadb faiss structured output outputs hugging face huggingface transformers language model generative ایل ایل ایم پرامپٹ ایمبیڈنگ"
  },
  {
    id: "skills-backend", section: "about", group: "skill",
    title: { en: "Backend and deployment", ur: "بیک اینڈ اور ڈیپلائمنٹ" },
    en: "Backend and deployment: FastAPI, Streamlit, Docker, Git and GitHub.",
    ur: "بیک اینڈ اور ڈیپلائمنٹ: FastAPI، Streamlit، Docker، Git اور GitHub۔",
    kw: "backend deployment deploy fastapi streamlit docker git github api apis server containers container devops ڈاکر ڈاکر بیک اینڈ ڈیپلائمنٹ"
  },
  {
    id: "learning", section: "about", group: "info",
    title: { en: "Learning", ur: "سیکھنا" },
    en: "He is currently learning deep learning, fine-tuning and LLM evaluation. He is self-taught through online courses (including CodeWithMosh), W3Schools and Google learning resources, and learns by building real projects.",
    ur: "وہ فی الحال ڈیپ لرننگ، فائن ٹیوننگ اور LLM ایویلیویشن سیکھ رہے ہیں۔ انہوں نے آن لائن کورسز (بشمول CodeWithMosh)، W3Schools اور گوگل کے وسائل سے خود سیکھا ہے، اور حقیقی پروجیکٹس بنا کر سیکھتے ہیں۔",
    kw: "learning learn learned currently studying next deep learning fine tuning fine-tuning evaluation self taught selftaught courses course codewithmosh mosh w3schools google sikhna seekhna seekh sikh rahe raha kya sikhte سیکھ سیکھنا سیکھ رہے کورسز کورس"
  },
  {
    id: "projects", section: "portfolio", group: "overview",
    title: { en: "Projects", ur: "پروجیکٹس" },
    en: "Hamza has built 6 projects. AI and ML: Document Q&A Chatbot (RAG), End-to-End ML Project with API, Urdu / Roman Urdu Sentiment Classifier and AI Resume Analyzer. Web: PakUrdu and an E-commerce website. Ask about any one by name.",
    ur: "حمزہ نے 6 پروجیکٹس بنائے ہیں۔ AI اور ML: ڈاکیومنٹ Q&A چیٹ بوٹ (RAG)، API کے ساتھ اینڈ ٹو اینڈ ML پروجیکٹ، اردو / رومن اردو سینٹیمنٹ کلاسیفائر اور AI ریزیومے اینالائزر۔ ویب: PakUrdu اور ایک ای کامرس ویب سائٹ۔ کسی بھی پروجیکٹ کا نام لے کر مزید پوچھ سکتے ہیں۔",
    kw: "projects project work works portfolio built made created list all kaam projects prajects banaye banaya bnaye bnaya kitne konse kon se پروجیکٹ پروجیکٹس کام منصوبے منصوبہ بنائے بنایا کون سے کتنے"
  },
  {
    id: "project-rag", section: "portfolio", group: "project",
    title: { en: "Document Q&A Chatbot (RAG)", ur: "ڈاکیومنٹ Q&A چیٹ بوٹ (RAG)" },
    link: { href: "projects/rag-chatbot.html", en: "Project details", ur: "پروجیکٹ کی تفصیل" },
    en: "Document Q&A Chatbot (RAG): upload PDFs and ask questions in plain English. It answers using embeddings, ChromaDB vector search and an LLM API, shows source citations (file name and page), and says so when the documents do not contain the answer. Built with Python, FastAPI and Docker.",
    ur: "ڈاکیومنٹ Q&A چیٹ بوٹ (RAG): PDF اپ لوڈ کریں اور عام زبان میں سوال پوچھیں۔ یہ ایمبیڈنگز، ChromaDB ویکٹر سرچ اور LLM API کے ذریعے جواب دیتا ہے، ماخذ (فائل کا نام اور صفحہ نمبر) دکھاتا ہے، اور جواب دستاویزات میں نہ ہو تو صاف بتا دیتا ہے۔ یہ Python، FastAPI اور Docker سے بنا ہے۔",
    kw: "document qa q&a rag chatbot pdf pdfs citations citation retrieval question answering documents ڈاکیومنٹ ڈاکومنٹ چیٹ بوٹ پی ڈی ایف"
  },
  {
    id: "project-ml", section: "portfolio", group: "project",
    title: { en: "End-to-End ML Project with API", ur: "اینڈ ٹو اینڈ ML پروجیکٹ اور API" },
    link: { href: "projects/ml-api-project.html", en: "Project details", ur: "پروجیکٹ کی تفصیل" },
    en: "End-to-End ML Project with API (Titanic survival prediction): data cleaning, EDA, feature engineering, model comparison and tuning, then served through a FastAPI endpoint in Docker. The selected Logistic Regression model scored 82.6% in cross-validation and 83.2% accuracy (ROC-AUC 0.865) on a held-out test set.",
    ur: "اینڈ ٹو اینڈ ML پروجیکٹ اور API (ٹائی ٹینک میں بچنے کی پیش گوئی): ڈیٹا کی صفائی، EDA، فیچر انجینئرنگ، ماڈلز کا موازنہ اور ٹیوننگ، پھر Docker میں FastAPI کے ذریعے سروس۔ منتخب کردہ Logistic Regression ماڈل نے کراس ویلیڈیشن میں 82.6% اور الگ رکھے گئے ٹیسٹ سیٹ پر 83.2% درستگی (ROC-AUC 0.865) حاصل کی۔",
    kw: "end to end ml machine learning api titanic survival prediction logistic regression accuracy result results score cross validation roc auc model ٹائی ٹینک ٹائٹینک درستگی نتیجہ نتائج"
  },
  {
    id: "project-urdu", section: "portfolio", group: "project",
    title: { en: "Urdu / Roman Urdu Sentiment Classifier", ur: "اردو / رومن اردو سینٹیمنٹ کلاسیفائر" },
    link: { href: "projects/urdu-sentiment.html", en: "Project details", ur: "پروجیکٹ کی تفصیل" },
    en: "Urdu / Roman Urdu Sentiment Classifier: classifies text as positive, neutral or negative. It compares TF-IDF with Logistic Regression against a fine-tuned Hugging Face transformer on the same train/test split. After cleaning, 19,356 sentences were used, and the TF-IDF model reached 66.8% accuracy and 0.658 macro-F1. The transformer comparison is set up and its result is still to be added.",
    ur: "اردو / رومن اردو سینٹیمنٹ کلاسیفائر: متن کو مثبت، غیر جانبدار یا منفی میں تقسیم کرتا ہے۔ اس میں TF-IDF + Logistic Regression کا موازنہ ایک fine-tuned Hugging Face ٹرانسفارمر سے ایک ہی ٹرین/ٹیسٹ اسپلٹ پر کیا گیا ہے۔ صفائی کے بعد 19,356 جملے استعمال ہوئے اور TF-IDF ماڈل نے 66.8% درستگی اور 0.658 macro-F1 حاصل کیا۔ ٹرانسفارمر کے موازنے کا سیٹ اپ تیار ہے اور اس کا نتیجہ ابھی شامل ہونا باقی ہے۔",
    kw: "urdu roman sentiment classifier classification positive negative neutral tfidf tf-idf transformer nlp dataset sentences accuracy f1 result results اردو رومن سینٹیمنٹ جذبات تجزیہ کلاسیفائر مثبت منفی"
  },
  {
    id: "project-resume", section: "portfolio", group: "project",
    title: { en: "AI Resume Analyzer", ur: "AI ریزیومے اینالائزر" },
    link: { href: "projects/resume-analyzer.html", en: "Project details", ur: "پروجیکٹ کی تفصیل" },
    en: "AI Resume Analyzer: paste a resume and a job description to get a match score, matched skills, skill gaps and suggested edits as validated structured JSON. Built with Python, Flask and an LLM API, with a keyword-matching demo mode when no API key is set.",
    ur: "AI ریزیومے اینالائزر: ریزیومے اور جاب ڈسکرپشن پیسٹ کریں تو میچ اسکور، میچ ہونے والی مہارتیں، کمی والی مہارتیں اور بہتری کی تجاویز ساختہ JSON کی شکل میں ملتی ہیں۔ یہ Python، Flask اور LLM API سے بنا ہے، اور API کلید نہ ہو تو کی ورڈ میچنگ والا ڈیمو موڈ چلتا ہے۔",
    kw: "ai resume analyzer analyser cv job description match score gaps json flask structured ریزیومے ریزیوم اینالائزر جاب"
  },
  {
    id: "project-pakurdu", section: "portfolio", group: "project",
    title: { en: "PakUrdu", ur: "PakUrdu" },
    link: { href: "https://zulfiqarteams.github.io/Portfolio_Website/PakUrdu/", en: "Live demo", ur: "لائیو ڈیمو" },
    en: "PakUrdu: a web app for practicing Urdu typing. A live demo is linked from the portfolio section.",
    ur: "PakUrdu: اردو ٹائپنگ کی مشق کے لیے ایک ویب ایپ۔ اس کا لائیو ڈیمو پورٹ فولیو سیکشن سے کھل جاتا ہے۔",
    kw: "pakurdu pak urdu typing type practice keyboard web app website live demo ٹائپنگ اردو ٹائپنگ مشق ویب ایپ"
  },
  {
    id: "project-web", section: "portfolio", group: "project",
    title: { en: "E-commerce website and portfolio", ur: "ای کامرس ویب سائٹ اور پورٹ فولیو" },
    link: { href: "https://github.com/HamzaSajid-bro/Ecommrce_Website", en: "GitHub repo", ur: "GitHub ریپو" },
    en: "E-commerce Website: a shopping site with product listings, built as a web development project. This personal portfolio website is also his own work.",
    ur: "ای کامرس ویب سائٹ: پروڈکٹ لسٹنگ والی شاپنگ سائٹ، جو ویب ڈویلپمنٹ پروجیکٹ کے طور پر بنائی گئی۔ یہ پورٹ فولیو ویب سائٹ بھی انہی کا کام ہے۔",
    kw: "ecommerce e-commerce shop shopping store website web development portfolio site products listings ای کامرس شاپنگ ویب سائٹ ویب ڈویلپمنٹ دکان"
  },
  {
    id: "contact", section: "contact", group: "info",
    title: { en: "Email: muhammadHamzaSajid00@gmail.com. Phone: +92 313 6473895. LinkedIn: linkedin.com/in/muhammadhamzaaiengineer. GitHub: github.com/muhammadhamza-AiEngineer. YouTube: @HamzaSajid-0786. You can also use the contact section of this page.", ur: "رابطہ" },
    en: "Email: muhammadHamzaSajid00@gmail.com. GitHub: github.com/muhammadhamza-AiEngineer. YouTube: @HamzaSajid-0786. You can also use the contact section of this page. No phone number is listed here, so email is the best way to reach him.",
    ur: "ای میل: muhammadHamzaSajid00@gmail.com۔ فون: +92 313 6473895۔ LinkedIn: linkedin.com/in/muhammadhamzaaiengineer۔ GitHub: github.com/muhammadhamza-AiEngineer۔ YouTube: @HamzaSajid-0786۔ آپ اس صفحے کا رابطہ سیکشن بھی استعمال کر سکتے ہیں۔",
    kw: "contact email mail gmail reach message github youtube social links linkedin whatsapp phone number mobile call connect get in touch raabta rabta rabita email id رابطہ ای میل ایمیل نمبر فون موبائل واٹس ایپ یوٹیوب گٹ ہب"
  },
  {
    id: "hiring", section: "home", group: "info",
    title: { en: "Opportunities and CV", ur: "مواقع اور CV" },
    link: { href: "img/Hamza_Sajid_AI_Engineer_CV.pdf", en: "Download CV", ur: "CV ڈاؤن لوڈ" },
    en: "Hamza is looking for an AI Engineer internship or junior role where he can contribute to real projects and grow with a team. His CV can be downloaded with the Download CV button.",
    ur: "حمزہ AI انجینئر انٹرن شپ یا جونیئر کردار کی تلاش میں ہیں جہاں وہ حقیقی پروجیکٹس میں حصہ ڈال سکیں اور ٹیم کے ساتھ آگے بڑھ سکیں۔ ان کا CV 'Download CV' بٹن سے ڈاؤن لوڈ کیا جا سکتا ہے۔",
    kw: "hire hiring job jobs internship intern junior role opportunity opportunities available availability looking cv resume download pdf naukri nokri jobs employment work with روزگار نوکری انٹرن شپ سی وی ڈاؤن لوڈ ملازمت"
  },
  {
    id: "location", section: "contact", group: "info",
    title: { en: "Location", ur: "مقام" },
    en: "Hamza is based in Hafizabad, Punjab, Pakistan.",
    ur: "حمزہ حافظ آباد، پنجاب، پاکستان میں رہتے ہیں۔",
    kw: "location where live lives based city town from address country kahan rehte rehta sheher shehar shahar pata hafizabad pakistan punjab کہاں رہتے شہر پتہ مقام حافظ آباد پاکستان"
  },
  {
    id: "about-bot", section: "home", group: "info",
    title: { en: "About this assistant", ur: "اس اسسٹنٹ کے بارے میں" },
    en: "I am a small custom assistant built into this portfolio. It is retrieval-augmented: your question is matched against a knowledge base written from Hamza's CV and projects (BM25 search, in English and Urdu), and I answer only from the passages found, showing where they came from. Everything runs in your browser, with no server or API.",
    ur: "میں اس پورٹ فولیو میں شامل ایک چھوٹا کسٹم اسسٹنٹ ہوں۔ آپ کا سوال حمزہ کے CV اور پروجیکٹس سے بنے علمی ذخیرے میں (BM25 سرچ کے ذریعے، انگریزی اور اردو میں) تلاش کیا جاتا ہے، اور میں صرف ملنے والے حصوں سے جواب دیتا ہوں اور ماخذ بھی دکھاتا ہوں۔ یہ سب آپ کے براؤزر میں چلتا ہے، کسی سرور یا API کے بغیر۔",
    kw: "this chatbot bot assistant works work working how built itself yourself you retrieval custom bm25 kaise kaam karta karte yeh ye bot چیٹ بوٹ اسسٹنٹ کیسے کام کرتا کرتی آپ خود"
  }
];