# HCI design notes – SmartTech redesign

This file lists the interface changes and the HCI principle each one applies. Use it for the
"Design Notes" of each task in the prototype section of the report. The usability findings,
numbers and quotes in the report must come from your own test sessions.

Principles referenced:
**N1–N10** = Nielsen's 10 usability heuristics, **S** = Shneiderman's golden rules,
**Fitts** = Fitts's law, **Hick** = Hick's law, **Gestalt** = proximity / similarity / common region,
**WCAG** = Web Content Accessibility Guidelines 2.1.

---

## Global

| Change | Principle |
|---|---|
| One design system (colour tokens, type scale, radius hierarchy, one button style per role) used on every page, shop and admin | N4 Consistency and standards, S1 Strive for consistency |
| Primary actions are violet pills, secondary are outlined, destructive are red; at most one primary per screen | N4, N8 Aesthetic and minimalist design, Gestalt similarity |
| Buttons and touch targets at least 44 px high; cart, add-to-cart and checkout buttons are large and placed where the eye ends | Fitts's law, WCAG 2.5.5 |
| Visible keyboard focus ring on every control, "Skip to content" link, labelled icon buttons (`aria-label`), landmarks and headings | WCAG 2.4.1 / 2.4.7, N7 Flexibility |
| Animations stop for people who turn on "reduce motion"; the carousel has a pause button | WCAG 2.2.2 / 2.3.3, N3 User control |
| Text contrast checked (ink #1d1530 on white, white on ink, violet buttons with white text) | WCAG 1.4.3 |
| Plain, action-based labels: "Add to cart", "Place order, Rs 834,997", "Log in to check out", "Track orders" | N2 Match between system and real world |
| Prices always in rupees with the same format, "Free" delivery stated everywhere (cart, checkout, email) | N2, N4 |

## Header and navigation (Task: find a product)

| Change | Principle |
|---|---|
| Announcement bar states delivery, payment and warranty up front (like the reference site) | N1 Visibility, N2 |
| Search is the widest element in the header; it keeps the searched word and has a clear (×) button | N6 Recognition rather than recall, N3 User control |
| Category bar under the header on every shop page; the current category is highlighted | N1 "Where am I?", N6 |
| Cart button shows the live number of items | N1 Visibility of system status |
| Breadcrumbs on category and product pages | N1, N3 (easy way back) |
| Only 5 categories with icons + names | Hick's law (fewer, clearer choices), N6 |

## Home page

| Change | Principle |
|---|---|
| Hero carousel: real product photos on a tint of that product's colour; named tabs instead of dots; pause, previous, next, arrow keys | N6 (named tabs), N3, WCAG 2.2.2 |
| Category tiles with real photos and product counts | N6, Gestalt common region |
| Trust strip (free delivery, payment options, genuine/PTA, replacement) | N2, builds confidence before purchase |
| Product cards: photo, colour dots, name, one-line description, rating with count, price, "Add" button; badges for New, Top rated, Sold out | N6, N8, Gestalt proximity |
| Quick "Add" on the card adds the first colour and confirms with a message naming the item and colour | S3 Informative feedback, N1 |
| Sort (price, rating, name) and "In stock only" filter with a live result count | N7 Flexibility and efficiency, N1 |
| Empty search results explain what to try and offer suggested searches | N9 Help users recover from errors |
| FAQ answers delivery, payment, confirmation email and review questions | N10 Help and documentation |

## Product page (Task: choose colour/quantity and add to cart)

| Change | Principle |
|---|---|
| Visitors can view products without logging in (before, they were sent to the login page) | N3 User control and freedom, reduces drop-off |
| Thumbnails per colour; clicking one also selects that colour, so photo and choice always match | N4, N6 |
| Colour swatches show the colour name, and the selected name appears next to "Colour:" | N6 Recognition rather than recall |
| Quantity stepper: minus is disabled at 1, plus at 99 (no error messages needed) | N5 Error prevention |
| "Add to cart" and "Buy now" side by side; after adding, the page shows "2 in your cart. View cart" | S3 Feedback, N7 shortcut |
| Delivery date estimate, payment options and warranty right under the buttons | N2, N10 |
| Specifications shown as a two-column table instead of a text block | N8, Gestalt proximity |
| Rating summary with a 5-to-1 star breakdown; "Verified purchase" on each review | N1, trust |
| Review form explains who can review and when; star picker shows words ("Very good") | N10, N2 |

## Cart (Task: review the cart)

| Change | Principle |
|---|---|
| Removing an item shows "Removed … Undo" for 5 seconds | N3 User control (undo), S6 Easy reversal of actions |
| "Clear cart" asks for confirmation first, then still offers Undo | N5 Error prevention, S5 |
| Order summary always visible on the right with subtotal, free delivery and total | N1, N6 |
| Guests keep their cart and are asked to log in only at checkout, then returned to checkout | N3, S4 Design dialogs to yield closure |
| Friendly empty state with a "Start shopping" action | N9 |

## Checkout (Task: place an order)

| Change | Principle |
|---|---|
| Step indicator: Cart, Delivery and payment, Order placed | N1, S4 Closure |
| Form errors appear under the field that has the problem, in words that say how to fix it; the first wrong field gets focus | N9 Recover from errors, N5, WCAG 3.3.1 |
| Phone field explains why it is needed ("The courier calls this number") | N10 |
| Payment methods as large cards; methods not available abroad are disabled with the reason | N5, N1 |
| The place-order button names the action and amount ("Place order, Rs 834,997") | N2, S3 |
| Summary tells the customer where the confirmation email will go | N1 |

## After the order (Task: track an order)

| Change | Principle |
|---|---|
| Success banner on the order page: "Thank you, your order is placed! We emailed a confirmation to …" | S3 Informative feedback, S4 Closure |
| HTML confirmation email with items, total, address and a "Track your order" button | N1, S4 |
| Delivery tracker (Placed, Dispatched, Delivered) with the time of each step and a live countdown to the next one; the page refreshes itself | N1 Visibility of system status |
| Statuses change automatically, so customers don't wait for an admin | N1, S7 Support internal locus of control |
| My orders has tabs (On the way, Delivered, All) and a mini tracker on each order | N6, N8 |

## Log in / sign up

| Change | Principle |
|---|---|
| Visible labels above fields (instead of floating placeholders) | N6, WCAG 3.3.2 |
| Show/hide password button | N5 (fewer typing errors), N3 |
| Password rule shown live with a tick when met | N1, N5 |
| Clear message when the email or password is wrong; "Log in instead" when the email already exists | N9 |
| Log in from checkout says "Your cart is saved" and returns to checkout | N1, N3 |

## Admin

| Change | Principle |
|---|---|
| Sidebar navigation with the current page highlighted and a badge with open orders | N1, N6 |
| Dashboard KPIs (revenue, orders, to deliver, customers), 7-day sales chart, delivery-status chart | N1, N8 |
| "Coming up automatically" list with countdowns shows what the system will do next | N1 Visibility of system status |
| Orders: status tabs with counts, search, colour-coded status selects, live countdown under each delivery status | N1, N6, N7 |
| A switch per order to pause automation; manual changes still allowed | N3 User control, S7 Internal locus of control |
| Notification when an order moves automatically ("Order #… dispatched") | S3 Feedback |
| Products table with photos, stock switch, rating, and view/delete icons with tooltips | N6, N7 |
| Delete asks for confirmation in a dialog that focuses "Cancel" and explains the result | N5 Error prevention, S5 |
| Add product: labelled sections, category cards, colour list with photo previews, live "Shop preview" card, inline errors | N1, N5, N6, N9 |
| Fixed: removing a colour photo now really removes it; the form resets after saving | N5 |

---

## Ideas for usability-test tasks (Section 1 of the report)

1. Find an iPhone in Sky Blue and add it to the cart.
2. Compare two MacBooks and add the cheaper one.
3. Remove an item from the cart, then undo it.
4. Check out with cash on delivery (find and fix a form error on the way).
5. Find out when your order will be delivered.
6. (Admin) Pause the automatic update for one order and mark it delivered by hand.
