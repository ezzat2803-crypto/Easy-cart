# EasyCart — simple student version

Same five-page demo store, same six products and images, with shorter code and small comments connecting HTML, CSS, and JavaScript.

## Run it (XAMPP)

1. Copy this folder into `C:\xampp\htdocs\`.
2. Start **Apache** and **MySQL** in the XAMPP Control Panel.
3. Open http://localhost/phpmyadmin, choose **Import**, select `database.sql`.
4. Open http://localhost/EasyCart-NEW/

Double-clicking `index.html` will not work: PHP needs a server.

## The files

- `*.html` — the five pages (XHTML 1.0 Strict)
- `style.css` — styling and responsive design
- `js/app.js` page behaviour, `js/validation.js` regex checks, `js/api.js` AJAX
- `api/db.php` connection, `api/products.php` product JSON, `api/order.php` validate and save
- `database.sql` — tables and products
- `data/cities.xml` — checkout cities
- `docs/` — documentation

## How the three languages connect

```html
<!-- HTML gives an element an ID and a class: -->
<div id="featured-products" class="product-grid"></div>
```

```css
/* CSS uses a dot for a class: */
.product-grid { display: grid; }
```

```js
// JavaScript uses # to select the HTML ID:
document.querySelector("#featured-products").innerHTML = "...";
```

Products are stored in the `products` table. Prices are in EGP. The cart and wishlist are kept in localStorage; placed orders are saved in MySQL.

**Important:** class demo only. No real payments or deliveries.
