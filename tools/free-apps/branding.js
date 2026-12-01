/* Shared brand presentation for free applications. No application data or storage access. */
(function (root) {
  "use strict";
  const config = root.MkFreeAppBranding;
  const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const logo = (className) => `<img class="${className}" src="${config.logoDataUrl}" alt="${escape(config.name)} logosu" width="192" height="192">`;
  const website = () => `<a href="${escape(config.websiteUrl)}" target="_blank" rel="noopener noreferrer">${escape(config.websiteLabel)}</a>`;
  root.MkFreeAppBrand = {
    config,
    applicationHeader: (product, description) => `${logo("mk-brand-logo")}<div><strong>${escape(product)}</strong><span>${escape(description)}</span></div>`,
    applicationFooter: () => `<p>${escape(config.applicationNotice)}</p>${website()}`,
    documentFooter: () => `<div class="mk-document-brand">${logo("mk-document-logo")}<div><p>${escape(config.documentNotice)}</p>${website()}</div></div>`,
    watermark: () => `<img src="${config.logoDataUrl}" alt="" width="192" height="192">`,
  };
})(globalThis);
