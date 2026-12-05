import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "পাতা পাওয়া যায়নি · Page not found | দৃষ্টিনেট DrishtiNet",
  robots: { index: false },
};

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * GitHub Pages serves this as 404.html for every unknown URL. Before showing the error it:
 *  - sends /<lang>/shops/<slug>/ (a shop approved after the last build) to /<lang>/shop/?s=<slug>
 *  - adds the missing language to paths like /find-a-shop/ → /bn/find-a-shop/
 */
const redirectScript = `(function(){try{
var base=${JSON.stringify(base)},p=location.pathname;
if(base&&p.indexOf(base)===0)p=p.slice(base.length);
var m=p.match(/^\/(bn|en)\/shops\/([^/]+)\/?$/);
if(m){location.replace(base+"/"+m[1]+"/shop/?s="+encodeURIComponent(decodeURIComponent(m[2])));return;}
var first=p.split("/")[1]||"";
if(first!=="bn"&&first!=="en"&&p!=="/"){var c=document.cookie.match(/(?:^|; )NEXT_LOCALE=(bn|en)/);location.replace(base+"/"+(c?c[1]:"bn")+p+location.search);}
}catch(e){}})();`;

export default function GlobalNotFound() {
  return (
    <html lang="bn">
      <body className="flex min-h-screen items-center justify-center p-6">
        <script dangerouslySetInnerHTML={{ __html: redirectScript }} />
        <main className="max-w-md space-y-4 text-center">
          <h1 className="text-2xl font-bold text-primary">পাতাটি পাওয়া যায়নি</h1>
          <p lang="en" className="text-muted-foreground">
            Page not found
          </p>
          <p>
            <a href={`${base}/bn/`} className="font-medium text-primary underline underline-offset-4">
              হোম পেজে যান
            </a>
            {" · "}
            <a href={`${base}/en/`} lang="en" className="font-medium text-primary underline underline-offset-4">
              Go to the home page
            </a>
          </p>
        </main>
      </body>
    </html>
  );
}
