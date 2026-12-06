# Bhansa Ghar - Restaurant Online Ordering App

A mobile-first food ordering web app for a restaurant in Kathmandu, Nepal. Made with **Angular 15** and **PrimeNG 15**, and it works as a **PWA** (you can install it on your phone). There is no backend: the menu comes from a JSON file, and the cart and orders are saved in the browser with LocalStorage.

Live app: https://bhansa-ghar-restaurant-app.netlify.app/

## What you can do in the app

1. Open the home page and pick a category or a popular dish
2. Browse the menu, filter by category, search for a dish
3. Open a dish to see the details, and write a special request ("less spicy")
4. Add dishes to the cart, and change the quantity with + and -
5. Check the cart and the order summary, and use a promo code
6. Go to checkout, fill in your details, choose **Delivery** or **Pickup** and a time
7. Choose how to pay, review the final amount and place the order
8. See the order page with the progress of the order
9. Open **My orders** to see old orders and order the same food again

## Things I added on top of the task

- Promo codes: `WELCOME10` (10% off the food) and `FREESHIP` (free delivery)
- A "My orders" page with an "Order again" button
- Delivery or pickup time (as soon as possible, or a time slot between 10am and 9pm)
- Payment choice: cash, or eSewa / Khalti (demo only, no real money is taken)
- Remembers your details for next time (you can turn this off at checkout)
- Nepal details: prices in Rs, 13% VAT, 98/97 mobile numbers, cities in the Kathmandu valley

## How to run it

You need Node 16 or 18 and npm.

```bash
npm install --legacy-peer-deps
npm start
```

Then open http://localhost:4200

To make the production build (the PWA only works with this build):

```bash
npm run build
```

The files end up in `dist/restaurant-app`.

## Project structure

```
src/app
├── components/        small parts used on many pages
│   ├── navbar/            top bar (desktop links)
│   ├── bottom-nav/        tab bar at the bottom (phones)
│   ├── cart-bar/          sticky "View cart" button
│   ├── food-card/         one dish card with a photo
│   ├── food-image/        shows a photo, or a drawing if the photo is missing
│   ├── quantity-control/  the - 1 + buttons
│   └── order-summary/     subtotal / promo / VAT / delivery / total
├── pages/             one folder per screen
│   ├── home/
│   ├── menu/
│   ├── item-detail/
│   ├── cart/
│   ├── checkout/
│   ├── confirmation/      the order page (/order/:id)
│   └── orders/            My orders
├── services/
│   ├── menu.service.ts    loads menu.json
│   ├── cart.service.ts    cart logic, promo codes, price maths, LocalStorage
│   └── order.service.ts   saves orders and the customer's details
├── guards/            stops you opening checkout with an empty cart, etc.
└── models/            TypeScript types (FoodItem, CartItem, Order)

src/assets/data/menu.json       all categories and dishes (18 dishes, most with choices)
src/assets/images/foods/        the food photos (see PHOTOS.txt)
```

Each component has its own `.ts`, `.html` and `.scss` file.

## Food photos

The photos are saved inside the project, in `src/assets/images/` (Angular serves everything in `src/assets` as public files):

```
src/assets/images/
├── foods/        one photo per dish and per choice (steam-momo.jpg, thukpa-egg.jpg ...)
├── categories/   the photo for each menu category
└── hero/         the banner on the home page
```

`food-images.json` and `menu.json` use paths like `assets/images/foods/steam-momo.jpg`.

**First time (or when you add new web links):**

```bash
npm run download-images
```

It downloads every web link into the folders above and changes the links in the json files to the local paths. It also writes `scripts/original-image-links.json`, so you know where each photo came from. Then commit the `src/assets/images` folder with the rest of the project.

To use your own photo, copy it into `src/assets/images/foods/` and put its path in `food-images.json`. Run `npm run check-images` to see that every photo is found.

## Deploying on Netlify

The `netlify.toml` file already has the settings (build command, publish folder, Node 18, and the redirect so `/menu`, `/cart` etc. work when you refresh).

1. Push this project to a **public** GitHub repository
2. On Netlify: Add new site, Import from Git, choose the repo
3. Leave the settings as they are and click Deploy
4. Open the link in an incognito window to check it works

## Notes

- Delivery is Rs 100 and free above Rs 1,500. Pickup is free. Change these in `cart.service.ts`.
- The order status on the order page is a guess based on how many minutes passed. There is no real kitchen behind it.
- Payment is cash only for real. eSewa and Khalti are only there to show how the screen would look.


## Changing a photo

Every dish has a photo path in **`src/assets/data/food-images.json`** (dish name, then path):

```json
"Steam Momo": "assets/images/foods/steam-momo.jpg",
"Thukpa > Egg": "assets/images/foods/thukpa-egg.jpg"
```

To change a photo, copy the new file into `src/assets/images/foods/` and change the path. Run `npm run check-images` to see that every photo is found and which dishes still share a photo. If a photo is missing, the app shows a plain coloured tile, so nothing looks broken.

The original websites of the photos are in `scripts/original-image-links.json` (made by `npm run download-images`). Credits are in [PHOTO-CREDITS.md](./PHOTO-CREDITS.md). For a real restaurant use your own photographs.

## Getting orders in your email (Formspree)

When a customer places an order, the app can send the details to your email with a free [Formspree](https://formspree.io) form.

1. Make a free account and a new form on formspree.io. Use your own email.
2. Copy the form id from the link `https://formspree.io/f/xxxxxxxx`, the id is `xxxxxxxx`.
3. Open `src/app/config.ts` and paste it in `FORMSPREE_ID`.
4. Build and deploy again.

The email has the order number, items, total, customer name, phone, address and time. If `FORMSPREE_ID` is empty, or the email fails, the customer still gets the normal confirmation page.

## Dishes with choices (Momo, Thakali, Sekuwa, Thukpa and more)

A dish can have rows of choices. In `src/assets/data/menu.json` it has an `optionGroups` list. Each row is one group, and the customer picks one choice in every row:

```json
"optionGroups": [
  { "name": "Choose your type", "options": [
      { "label": "Veg", "price": 400, "veg": true },
      { "label": "Mutton", "price": 600, "veg": false } ] },
  { "name": "Served with", "options": [
      { "label": "Rice", "price": 0 },
      { "label": "Dhido", "price": 0 } ] }
]
```

- In the **first row** the price is the full price of the dish with that choice.
- In the **next rows** the price is an extra (`0` = no extra cost).
- The menu card shows "From Rs ..." and a **Choose** button. The dish page shows the rows, and the price changes with the choices.
- In the cart, every combination is its own line, for example "Thakali Khana Set (Mutton, Rice)" and "Thakali Khana Set (Mutton, Dhido)".

Current choices and prices (Rs):

| Dish | Choices |
|---|---|
| Steam Momo | Veg 180, Chicken 220, Buff 200 |
| Jhol Momo | Veg 220, Chicken 260, Buff 240 |
| Fried Momo | Veg 200, Chicken 240, Buff 220 |
| C-Momo | Veg 230, Chicken 270, Buff 250 |
| Dal Bhat Set | Rice or Dhido, 350 |
| Thakali Khana Set | Veg 400, Chicken 520, Fish 520, Mutton 600, served with Rice or Dhido (no extra cost) |
| Curry with Rice | Buff 360, Chicken 380, Fish 400, Mutton 480 |
| Thukpa | Veg 230, Egg 250, Chicken 280 |
| Chowmein | Veg 190, Egg 210, Chicken 230, Buff 220 |
| Chatpate | Wai Wai 120, Chicken 160 |
| Sekuwa | Chicken 250, Buff 250, Pork 250, Mutton 300 |
| French Fries | Regular 150, Large 220 |
| Masala Tea | Masala 60, Black 40, Milk 50 |
| Lassi | Sweet 130, Salted 120, Mango 160 |
| Cold Coffee | Regular 160, Large 220 |
| Juju Dhau | Small 140, Large 240 |
| Sel Roti | 2 pieces 80, 4 pieces 150 |
| Gulab Jamun | 2 pieces 120, 4 pieces 220 |

The prices for the dishes other than Thakali, Sekuwa and Thukpa are examples. Change them in `menu.json`.

### Photos for choices

The photo on the dish page changes when a choice is tapped. Put the path in `food-images.json` with the dish name, then ` > `, then the choice:

```json
"Sekuwa > Buff": "assets/images/foods/sekuwa-buff.jpg"
```

The dish page shows the photo of the picked choice from the start (the first choice of each row is picked when the page opens). A choice without a link (like Rice) shows the normal photo of the dish (or the photo of another picked choice).
