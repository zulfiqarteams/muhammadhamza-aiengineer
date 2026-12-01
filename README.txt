INSTALL (koi purani file overwrite nahi hoti)

1) Is zip ko project folder mein extract karein. Nayi files add hongi:
   articles/ (3 pages), styles/article.css, styles/blog-cards.css,
   scripts/article.js, sitemap.xml, robots.txt

2) index.html mein 3 cheezein:
   a) <head> ke andar, </head> se pehle: patch/2-index-head.html ka content paste karein.
   b) Blogs section mein <div class="blogs"> ... ke andar purane 3 "Coming soon"
      cards hata kar patch/1-index-blog-cards.html ka content paste karein
      (poora <div class="blogs"> block replace hota hai).
   c) (Optional fix) img/rag.png ko img/rag.jpg kar dein, file ka naam rag.jpg hai.

3) scripts/motion.js: patch/3-motion-js.txt dekhein (optional).

4) Site live hone ke baad https://muhammadhamza-aiengineer.github.io/Portfolio ko apne asli link se replace karein:
   index.html, articles/*.html, sitemap.xml, robots.txt
