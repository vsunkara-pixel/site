# venkarealty.com website (v2, Dec 2026)

Files
- `index.html`: the complete, self-contained website (logos embedded). Upload this one file to any host.
- `venkarealty-site.zip`: index.html at the top level, ready to drag into AWS Amplify "Deploy without Git".

## Sources for the content (checked Dec 12, 2026)
- Homes.com agent profile: https://www.homes.com/real-estate-agents/venka-sunkara/397tfhg/
  (5-year record: 133 closings, $77.4M, avg $582.1K, range $245K-$1.3M; 9 active listings incl. 7 rentals;
  recent sales; office 941 N Providence Road, Media, PA 19063; PA license RS350408)
- RateMyAgent: https://www.ratemyagent.com/real-estate-agent/venka-sunkara-b17fei/sales (phone, 18 Popjoy Ln sale)
- Facebook page "Venka Realty Group": https://www.facebook.com/venkarealty/
- From Venka directly: full name, PA + DE licenses, 10+ years, English and Telugu.

## Please confirm before launch
- Sales figures (closings, volume, averages) were removed from the site at Srihith's request, Dec 12, 2026.
- Homes.com lists experience as 5 years; the site says 10+ (per Venka).
- Homes.com shows a second phone, (484) 665-7706. The site uses (484) 636-6268 only.
- DE license number, business email, and whether Tesla Realty Group wants its office phone/broker license shown.
- Listings are a snapshot; update or connect an IDX feed (Bright MLS) to keep them live.
- Contact form is not connected yet: point it at Formspree (see below) so messages reach Venka.

# (Earlier notes, from the v1 draft)

Files
- `index.html` — the complete, self-contained website. Upload this one file to any host.
- `site.html` — the same page in the form used for the claude.ai preview (no <html>/<head> wrapper).

## What's real vs. placeholder
Real (from Venka's public RateMyAgent profile, Nov 2026): name Venka Sunkara, brokerage Tesla Realty Group, LLC,
phone (484) 636-6268, 23 sales / $14.5M in last 12 months, 15 active listings, the 4 listings shown.
Licensed in PA and DE per Venka. Highlighted dashed boxes are placeholders: headshot, bio, email,
PA/DE license numbers, years of experience, languages, Delaware towns, brokerage office address, reviews.
No reviews were found online, so none are shown. Hide the "Draft preview" banner before launch (delete the `.draft` div).

## To go live
1. Buy the domain(s): venkarealty.com (and optionally venkarealty.com) at a registrar such as Cloudflare, Namecheap, Porkbun or Google/Squarespace Domains (about $10–15/yr each).
2. Host the site (free options work for a one-page site): Netlify or Cloudflare Pages (drag-and-drop `index.html`), or GitHub Pages.
3. Point the domain's DNS at the host and turn on HTTPS (both hosts do this automatically).
4. Connect the contact form: Netlify Forms (add `data-netlify="true"` and `name="contact"` to the <form>, remove the preview script handler), or Formspree. Messages then go to Venka's email.
5. Brokerage approval: PA and DE require advertising to show the broker's name and office info clearly; send the page to Tesla Realty Group's broker of record for sign-off.
6. Optional: business email (e.g. venka@venkarealty.com via Google Workspace), Google Business Profile, and an IDX/MLS feed (Bright MLS) for live listings, usually provided through the brokerage or an IDX vendor.

## Hosting on AWS (recommended: AWS Amplify Hosting)
Cost: a one-page site like this usually costs well under $1/month on Amplify, plus Route 53 ($0.50/month per hosted zone + domain fee, about $14/yr for .com).

1. Sign in to the AWS Console (create an account at aws.amazon.com if needed; turn on MFA for the root user).
2. Domain: Venka already owns venkarealty.com. If it's registered in Route 53, nothing to do here.
   If it's at another registrar (GoDaddy, Namecheap, etc.), keep it there; step 5 explains the DNS records to add.
3. Put index.html in a zip file (index.html must be at the top level of the zip, not inside a folder).
4. AWS Amplify > Create new app > "Deploy without Git" > name it "venkarealty" > drag in the zip > Save and deploy.
   You get a test URL like https://main.xxxx.amplifyapp.com right away.
5. Amplify app > Hosting > Custom domains > Add domain > choose venkarealty.com from Route 53.
   Amplify sets up the DNS records and a free SSL certificate (HTTPS). Takes ~15–30 minutes. Add the "www" subdomain too.
   Domain at another registrar: in Add domain, type venkarealty.com manually. Amplify shows a few CNAME/ANAME records
   (one for SSL verification, one for the root, one for www). Add those in the registrar's DNS settings, then wait for
   Amplify to show "Available". If the registrar can't do ANAME/ALIAS for the root, either forward the root to www at the
   registrar, or create a Route 53 hosted zone and switch the domain's nameservers to the four Route 53 ones.
6. To update the site later: Amplify app > Deploy updates > drag in a new zip.

Contact form on AWS: Amplify has no built-in form handling. Easiest is Formspree (free tier): create a form there,
set the <form> action to the Formspree URL with method="POST", and remove the preview-only submit script.
(Fully-AWS alternative: API Gateway + Lambda + Amazon SES to email Venka. More setup; can be built later.)

Alternative AWS setup: S3 bucket + CloudFront + ACM certificate + Route 53. Same result, more manual steps.

## Squarespace domain + AWS Amplify (Venka's setup)
(Domain is registered at Squarespace Domains. Same steps apply to GoDaddy, with that site's menus.)
Squarespace/GoDaddy DNS can't point the bare domain (venkarealty.com without www) at Amplify, so move DNS to Route 53.
The domain stays registered and renewed at Squarespace; only the nameservers change.

1. Deploy the site in Amplify first (zip index.html > Create new app > Deploy without Git). Check the test URL works.
2. Route 53 > Hosted zones > Create hosted zone > Domain name: venkarealty.com > Public > Create.
   Open the new zone and copy the four NS values (look like ns-123.awsdns-45.com).
3. Squarespace: account.squarespace.com/domains > venkarealty.com > DNS > Domain nameservers >
   "Use custom nameservers" > enter the four AWS values (no trailing dots) > Save. Confirm the warning.
   Before this: note any Squarespace DNS records you use for EMAIL (MX/TXT records, e.g. Microsoft 365 or GoDaddy email)
   and re-create them in the Route 53 zone, or email on the domain will stop working.
4. Wait for the change to spread (often under 1 hour, up to 48h). Check at https://dnschecker.org (NS lookup).
5. Amplify app > Hosting > Custom domains > Add domain > venkarealty.com (now listed from Route 53) >
   keep root and www > Configure. Amplify adds the records and the SSL certificate itself.
   Status goes SSL creation > SSL configuration > Domain activation > Available (about 15–30 min).
6. Visit https://venkarealty.com and https://www.venkarealty.com.

Cost: Route 53 hosted zone $0.50/month; Squarespace renewal unchanged.
