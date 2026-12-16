# Page templates

A page is one of five templates. The template decides the top of the page; everything under it is built from the shared body sections. Templates run from image-led to content-led: Showcase, Split, Explainer, Index, Text.

## A · Showcase — "look at it"
Pages about one thing worth seeing: **Home, Part, Demo cars.**
1. Title, columns 1-6
2. Breadcrumb, one line
3. Fact row: figure in column 1, one property per column (Home: the car picker in columns 3-6)
4. Image, columns 1-6, cut by the fold (about a third to two thirds of it visible at 1280×760)
5. Body sections

![Showcase](/_blob/32dbefe32a5aeb251241b48191b425b9)

## B · Split — "this one, and what to do with it"
**Vehicle, System, Request.** One template with three panel kinds.
1. Title, columns 1-6
2. Breadcrumb
3. Image, columns 1-4
4. Panel, columns 5-6: a list (the trims on a vehicle), facts (a system's price, tunes, fit) or a form (a request)
5. Body sections

![Split](/_blob/2f93cdfb84743b870cdfc01c82410d55)

## C · Index — "choose from these"
**Trim, Compare** (later: order status, account). No hero image.
1. Title, columns 1-6
2. Breadcrumb
3. Fact row
4. The list or table starts above the fold; it IS the content. Images live inside rows when needed.

![Index](/_blob/670bd044bdac67207ee439ddc1832d8b)

## D · Explainer — "understand this"
**Part category, How it works.**
1. Title, columns 1-3
2. Intro text, columns 1-3, with facts under it
3. Tall image or illustration, columns 4-6
4. Cards (a category's parts) or steps (a process)

![Explainer](/_blob/a5e2dcf83d150fd20a8562f393e17fe5)

## E · Text — "read this"
**About, warranty and terms, install guides, the confirmation after a request.**
1. Title, columns 1-6
2. Breadcrumb
3. One reading column, columns 2-5, with plain subheads. Nothing beside it.

![Text](/_blob/d5c38ded0833e792f089adc4be66463e)

## Body sections (shared)
- **List rows** — name / size or price / link / reason (ListRow component). Each row opens with a single 1px rule.
- **Cards** — square product images, three across; name and one line under each.
- **Steps** — numbered in mono, title, two lines of reason.
- **Spec table** — two columns of label / value pairs in mono, one rule each.
- **Response graph** — columns 3-6 at 16:9.
- **Form** — square 1.5px-framed fields, one ink button that says what happens next ("Request this system").
