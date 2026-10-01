/*
 * JMI Hub: site settings. Edit this one file; every page reads from it.
 * Leave a value as "" and that feature stays hidden until you're ready.
 *
 * Launch checklist lives in README.md. Run `node scripts/preflight.mjs`
 * to see what's still missing.
 */
window.JMI_CONFIG = {
  brand: "JMI Hub",

  // Your registered business name, used in the Terms and Privacy pages
  // (e.g. "JMI Hub LLC"). Blank = just the brand name above.
  legalName: "",

  // Shown in the footer / contact section. Change if you'd rather not show a city.
  location: "Panama City, FL",

  // Pre-filled in the free-preview form and the outreach builder.
  defaultCity: "Panama City",
  defaultState: "FL",

  // How customers reach you. Blank = hidden.
  email: "",   // e.g. "hello@jmihub.org"
  phone: "",   // e.g. "850-555-0100"

  // Where the contact form sends leads. Paste a Formspree / Formsubmit / Basin
  // endpoint URL. If blank, the form opens the visitor's email app instead
  // (which needs `email` above).
  formEndpoint: "",

  // Stripe Payment Links, one per plan (see README). Blank = that plan's
  // button jumps to the contact form instead.
  payLinks: {
    starter: "",
    pro: "",
    full: ""
  }
};
