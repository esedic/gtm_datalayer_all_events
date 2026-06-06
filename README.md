# GTM DataLayer — All Events for OpenCart 3

## Files included

| File               | Purpose                                                                        |
| ------------------ | ------------------------------------------------------------------------------ |
| install.xml        | OCMOD — hooks into PHP controllers for all server-side events                  |
| gtm-events.js      | JavaScript — handles add_to_cart, remove_from_cart, select_item, generate_lead |
| twig_snippets.twig | Code snippets to paste into theme templates                                    |

This builds on top of the purchase event OCMOD from the first package.
Install this separately — do not merge the two install.xml files.

---

## Overview of what each event requires

| Event                   | Mechanism          | Files changed                         |
| ----------------------- | ------------------ | ------------------------------------- |
| page_data (user/device) | OCMOD → PHP        | common/header.php + header.twig       |
| view_item               | OCMOD → PHP        | product/product.php + product.twig    |
| view_item_list          | OCMOD → PHP        | product/category.php + category.twig  |
| select_item             | JS data attributes | category.twig + gtm-events.js         |
| add_to_cart             | JS data attributes | product.twig + gtm-events.js          |
| remove_from_cart        | JS data attributes | cart.twig + gtm-events.js             |
| view_cart               | OCMOD → PHP        | checkout/cart.php + cart.twig         |
| begin_checkout          | OCMOD → PHP        | checkout/checkout.php + checkout.twig |
| search                  | OCMOD → PHP        | product/search.php + search.twig      |
| generate_lead           | JS data attribute  | newsletter form + gtm-events.js       |

---

## Step 1 — Install the OCMOD

Same process as the purchase OCMOD:

1. Package install.xml into a zip:
   - Create an empty upload/ folder
   - Put install.xml at the root
   - Name the zip: gtm_datalayer_all_events.ocmod.zip
2. Upload via Extensions → Installer
3. Go to Extensions → Modifications → click Refresh
4. Confirm "GTM DataLayer - All Events" is enabled (green)

---

## Step 2 — Deploy the JavaScript file

Copy gtm-events.js to your server:

    catalog/view/theme/XXXXX/view/javascript/gtm-events.js

---

## Step 3 — Edit theme templates

Below are all the template files you need to edit.
Refer to twig_snippets.twig for the exact code to paste in each case.

### 3a. catalog/view/theme/XXXXX/template/common/header.twig

Find the line right after your GTM noscript block, e.g.:

    <!-- End Google Tag Manager (noscript) -->

Add AFTER it:

- The gtm_page_data push script (section 1 in twig_snippets.twig)
- The <script src="...gtm-events.js"> include tag

### 3b. catalog/view/theme/XXXXX/template/product/product.twig

Two changes:

1. Paste the view_item push script (section 2) before </body>
2. Find the Add to Cart button (id="button-cart") and add the data-gtm-\* attributes
   listed in section 2. The button's existing onclick/class attributes stay the same.

Also add two lines to install.xml's view_item block (already noted inline in
twig_snippets.twig):
$data['gtm_price_raw'] = $gtm_net_price;
$data['gtm_discount_raw'] = ...;

### 3c. catalog/view/theme/XXXXX/template/product/category.twig

Two changes:

1. Paste the view_item_list push script (section 3) before </body>
2. Find the product name <a> link inside the product loop and add
   the data-gtm-select-item and related data-gtm-\* attributes.
   The href and inner text stay the same.

### 3d. catalog/view/theme/XXXXX/template/checkout/cart.twig

Two changes:

1. Paste the view_cart push script (section 4) before </body>
2. Find the remove button in the cart product loop and add
   the data-gtm-remove-from-cart and related data-gtm-\* attributes.

### 3e. catalog/view/theme/XXXXX/template/checkout/checkout.twig

One change:

- Paste the begin_checkout push script (section 5) before </body>

### 3f. catalog/view/theme/XXXXX/template/product/search.twig

One change:

- Paste the search + view_item_list push script (section 6) before </body>

### 3g. Newsletter / lead form template

Find your newsletter form (usually in footer.twig or a newsletter module template).
Add data-gtm-lead-form to the <form> tag. No other changes needed.

---

## Step 4 — Clear caches

1. Admin → Dashboard → blue cog → Refresh theme
2. Admin → Settings → Server → clear cache
3. Clear any server-side page cache if applicable

---

## Step 5 — Test each event

Open GTM Preview mode, then test each scenario:

| Scenario                          | Expected event              |
| --------------------------------- | --------------------------- |
| Load any page                     | page_data push in dataLayer |
| Open a product page               | view_item                   |
| Open a category page              | view_item_list              |
| Click a product name in a listing | select_item                 |
| Click Add to Cart                 | add_to_cart                 |
| Open cart page                    | view_cart                   |
| Click remove in cart              | remove_from_cart            |
| Open checkout                     | begin_checkout              |
| Complete order                    | purchase (from first OCMOD) |
| Submit newsletter form            | generate_lead               |
| Use search                        | search + view_item_list     |

For each, open DevTools → Console and run: window.dataLayer
The relevant event object should appear at the end of the array.

---

## Notes

### add_to_cart data attributes on the button

The JS reads product data from data attributes on the button.
These are rendered server-side in the Twig template, so they are always accurate
and don't require an extra AJAX call to get product details.

### remove_from_cart and cart_id

The remove button needs data-cart-remove="{{ product.cart_id }}" to trigger
OpenCart's existing removal logic. Do not remove this — just add the GTM
attributes alongside it.

### select_item doesn't block navigation

The JS fires the dataLayer push but does NOT call e.preventDefault(),
so the click still navigates to the product page normally.

### Currency

window.gtm_currency is set on every page via the header push.
All JS events read this global so the currency is always correct even
in multi-currency stores.

### theme product loop variables

In category.twig, the product loop variable is typically `product`
and the index is accessible via `loop.index0`. Verify this in your specific
version of the theme — if the loop variable name differs, update the
data attribute expressions accordingly.
