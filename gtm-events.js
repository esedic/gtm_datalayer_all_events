/**
 * GTM DataLayer — Client-side events
 * Handles: add_to_cart, remove_from_cart, select_item, generate_lead
 *
 * HOW TO INCLUDE:
 * Add this file to your theme's assets and include it in
 * catalog/view/theme/XXXXX/template/common/header.twig (or footer.twig):
 *
 *   <script src="{{ gtm_js_url }}"></script>
 *
 * Or simply paste the contents inline into your footer.twig.
 *
 * The add_to_cart / remove_from_cart endpoints are called via AJAX in OpenCart.
 * We intercept those AJAX calls using a fetch/XHR wrapper.
 */

(function () {
  "use strict";

  window.dataLayer = window.dataLayer || [];

  // ---------------------------------------------------------------
  // UTILITY: fetch product data from OpenCart's product info endpoint
  // ---------------------------------------------------------------
  function fetchProductGtmData(productId, callback) {
    fetch("index.php?route=product/product/info&product_id=" + productId)
      .then(function (r) {
        return r.json();
      })
      .then(function (d) {
        callback(d);
      })
      .catch(function () {
        callback(null);
      });
  }

  // ---------------------------------------------------------------
  // ADD TO CART
  // OpenCart fires cart/add via AJAX. We intercept the submit.
  // Works for both the product page button and quick-add buttons.
  // ---------------------------------------------------------------
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-gtm-add-to-cart]");
    if (!btn) return;

    var productId = btn.getAttribute("data-gtm-product-id");
    var qty = parseInt(btn.getAttribute("data-gtm-qty") || "1", 10);

    // Data is embedded server-side via data attributes (see twig snippets)
    var itemData = {
      google_business_vertical: "retail",
      affiliation: btn.getAttribute("data-gtm-affiliation") || "",
      coupon: btn.getAttribute("data-gtm-coupon") || "",
      discount: parseFloat(btn.getAttribute("data-gtm-discount") || "0"),
      index: 0,
      item_id: btn.getAttribute("data-gtm-item-id") || "",
      item_name: btn.getAttribute("data-gtm-item-name") || "",
      item_brand: btn.getAttribute("data-gtm-item-brand") || "",
      item_category: btn.getAttribute("data-gtm-category1") || "",
      item_category2: btn.getAttribute("data-gtm-category2") || "",
      item_category3: btn.getAttribute("data-gtm-category3") || "",
      item_category4: btn.getAttribute("data-gtm-category4") || "",
      item_category5: btn.getAttribute("data-gtm-category5") || "",
      item_list_id: btn.getAttribute("data-gtm-list-id") || "",
      item_list_name: btn.getAttribute("data-gtm-list-name") || "",
      item_variant: btn.getAttribute("data-gtm-variant") || "",
      price: parseFloat(btn.getAttribute("data-gtm-price") || "0"),
      quantity: qty,
    };

    window.dataLayer.push({ ecommerce: null });
    window.dataLayer.push({
      event: "add_to_cart",
      timestamp: new Date().toISOString(),
      ecommerce: {
        currency: window.gtm_currency || "EUR",
        value: Math.round(itemData.price * qty * 100) / 100,
        items: [itemData],
      },
    });
  });

  // ---------------------------------------------------------------
  // REMOVE FROM CART
  // OpenCart's cart page uses a button with name="remove" inside a form.
  // We capture clicks on remove buttons rendered with data attributes.
  // ---------------------------------------------------------------
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-gtm-remove-from-cart]");
    if (!btn) return;

    var qty = parseInt(btn.getAttribute("data-gtm-qty") || "1", 10);
    var price = parseFloat(btn.getAttribute("data-gtm-price") || "0");

    var itemData = {
      google_business_vertical: "retail",
      affiliation: btn.getAttribute("data-gtm-affiliation") || "",
      coupon: btn.getAttribute("data-gtm-coupon") || "",
      discount: parseFloat(btn.getAttribute("data-gtm-discount") || "0"),
      index: parseInt(btn.getAttribute("data-gtm-index") || "0", 10),
      item_id: btn.getAttribute("data-gtm-item-id") || "",
      item_name: btn.getAttribute("data-gtm-item-name") || "",
      item_brand: btn.getAttribute("data-gtm-item-brand") || "",
      item_category: btn.getAttribute("data-gtm-category1") || "",
      item_category2: btn.getAttribute("data-gtm-category2") || "",
      item_category3: btn.getAttribute("data-gtm-category3") || "",
      item_category4: btn.getAttribute("data-gtm-category4") || "",
      item_category5: btn.getAttribute("data-gtm-category5") || "",
      item_list_id: "",
      item_list_name: "",
      item_variant: btn.getAttribute("data-gtm-variant") || "",
      price: price,
      quantity: qty,
    };

    window.dataLayer.push({ ecommerce: null });
    window.dataLayer.push({
      event: "remove_from_cart",
      timestamp: new Date().toISOString(),
      ecommerce: {
        currency: window.gtm_currency || "EUR",
        value: Math.round(price * qty * 100) / 100,
        items: [itemData],
      },
    });
  });

  // ---------------------------------------------------------------
  // SELECT ITEM
  // Fired when user clicks a product link in a listing page.
  // Product links need the data attributes below (see twig snippets).
  // ---------------------------------------------------------------
  document.addEventListener("click", function (e) {
    var link = e.target.closest("[data-gtm-select-item]");
    if (!link) return;

    var itemData = {
      google_business_vertical: "retail",
      affiliation: link.getAttribute("data-gtm-affiliation") || "",
      coupon: "",
      discount: parseFloat(link.getAttribute("data-gtm-discount") || "0"),
      index: parseInt(link.getAttribute("data-gtm-index") || "0", 10),
      item_id: link.getAttribute("data-gtm-item-id") || "",
      item_name: link.getAttribute("data-gtm-item-name") || "",
      item_brand: link.getAttribute("data-gtm-item-brand") || "",
      item_category: link.getAttribute("data-gtm-category1") || "",
      item_category2: link.getAttribute("data-gtm-category2") || "",
      item_category3: link.getAttribute("data-gtm-category3") || "",
      item_category4: link.getAttribute("data-gtm-category4") || "",
      item_category5: link.getAttribute("data-gtm-category5") || "",
      item_list_id: link.getAttribute("data-gtm-list-id") || "",
      item_list_name: link.getAttribute("data-gtm-list-name") || "",
      item_variant: "",
      price: parseFloat(link.getAttribute("data-gtm-price") || "0"),
      quantity: 1,
    };

    window.dataLayer.push({ ecommerce: null });
    window.dataLayer.push({
      event: "select_item",
      timestamp: new Date().toISOString(),
      ecommerce: {
        item_list_id: itemData.item_list_id,
        item_list_name: itemData.item_list_name,
        items: [itemData],
      },
    });
    // Don't prevent default — let the link navigate normally
  });

  // ---------------------------------------------------------------
  // GENERATE LEAD
  // Fired on newsletter / lead form submit.
  // Add data-gtm-lead-form attribute to any form you want to track.
  // ---------------------------------------------------------------
  document.addEventListener("submit", function (e) {
    var form = e.target.closest("[data-gtm-lead-form]");
    if (!form) return;

    window.dataLayer.push({ ecommerce: null });
    window.dataLayer.push({
      event: "generate_lead",
      timestamp: new Date().toISOString(),
    });
  });
})();
