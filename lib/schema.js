// Describes every editable field. The admin panel builds its forms from this,
// so adding a field here is all that is needed to make it editable.
const T = (key, label, extra = {}) => ({ key, label, type: "text", ...extra });
const TA = (key, label, extra = {}) => ({ key, label, type: "textarea", ...extra });
const IMG = (key, label, extra = {}) => ({ key, label, type: "image", ...extra });
const LIST = (key, label, fields, extra = {}) => ({ key, label, type: "list", fields, ...extra });
const STR = (key, label, extra = {}) => ({ key, label, type: "strings", ...extra });

export const ICONS = ["panel", "kiosk", "wifi", "bell", "lab", "fingerprint", "camera", "network", "sound", "film", "shield", "headset"];

export const SCHEMA = [
  { key: "brand", label: "Brand and logo", hint: "Shown in the header, on the 3D board and in the footer.", fields: [
    T("name", "Brand name (big footer wordmark and board plate)"),
    T("suffix", "Line under the name"),
    IMG("logo", "Logo image (header)"),
    T("tagline", "Short tagline"),
  ]},
  { key: "nav", label: "Top menu", hint: "Links in the header. Use #section-ids such as #solutions, #contact.", isList: true, fields: [
    LIST("", "Menu links", [T("label", "Label"), T("href", "Link")], { itemLabel: "label" }),
  ]},
  { key: "hero", label: "1. Hero", fields: [
    T("eyebrow", "Small label"), TA("title", "Headline"), TA("text", "Intro text"),
    T("primaryLabel", "Main button label"), T("primaryHref", "Main button link"),
    T("secondaryLabel", "Second button label"),
    { key: "secondaryHref", label: "Brochure file or link (upload a PDF)", type: "file" },
    T("spec", "Small line under the buttons"),
  ]},
  { key: "trust", label: "2. Trust and numbers", fields: [
    T("eyebrow", "Small label"), T("title", "Heading"), TA("text", "Sub heading"),
    LIST("stats", "Numbers", [T("value", "Number (e.g. 19+)"), T("label", "Label")], { itemLabel: "value" }),
  ]},
  { key: "solutions", label: "3. Solutions", fields: [
    T("eyebrow", "Small label"), T("title", "Heading"), TA("text", "Sub heading"),
    LIST("items", "Solution cards", [
      { key: "icon", label: "Icon", type: "select", options: ICONS },
      T("tag", "Small tag"), T("title", "Title"), TA("text", "Description"),
      { key: "image", label: "Photo (upload or URL)", type: "image" },
    ], { itemLabel: "title" }),
  ]},
  { key: "why", label: "4. Why choose us", fields: [
    T("eyebrow", "Small label"), T("title", "Heading"), TA("text", "Sub heading"),
    LIST("points", "Points", [T("title", "Title"), TA("text", "Description")], { itemLabel: "title" }),
  ]},
  { key: "classroom", label: "5. Interactive panel (3D room)", fields: [
    T("title", "Heading"), TA("text", "Text"),
    LIST("callouts", "Two call-out boxes (first = left, second = right)", [T("value", "Big value"), TA("text", "Text")], { itemLabel: "value", max: 2 }),
  ]},
  { key: "showcase", label: "5b. Seminars & Branding", fields: [
    T("eyebrow", "Small label"), T("title", "Heading"),
    LIST("slides", "Photos", [
      T("title", "Title / Alt text"),
      { key: "image", label: "Photo (upload or URL)", type: "image" },
    ], { itemLabel: "title" }),
  ]},
  { key: "clients", label: "6. Clients, partners and group", fields: [
    T("title", "Heading"), TA("text", "Text"),
    STR("clients", "Client names"),
    T("partnersTitle", "Partners heading"), STR("partners", "Tech partner names"),
    T("groupTitle", "Group heading"),
    LIST("group", "Group of companies", [T("name", "Company"), T("text", "One line")], { itemLabel: "name" }),
  ]},
  { key: "voices", label: "7. Testimonials and certificates", fields: [
    T("testimonialsTitle", "Testimonials heading"),
    LIST("testimonials", "Testimonials", [T("name", "Name"), T("role", "Role or company"), TA("text", "Quote")], { itemLabel: "name" }),
    T("certTitle", "Certificates heading"),
    LIST("certificates", "Certificates", [T("title", "Title"), IMG("image", "Image")], { itemLabel: "title" }),
  ]},
  { key: "contact", label: "8. FAQ and contact", fields: [
    T("eyebrow", "Small label"), T("title", "Heading"), TA("text", "Text"),
    T("email", "Email address"), STR("phones", "Phone numbers"),
    T("faqTitle", "FAQ heading"),
    LIST("faqs", "Questions", [T("q", "Question"), TA("a", "Answer")], { itemLabel: "q" }),
    LIST("offices", "Offices", [T("city", "City"), T("tag", "Tag (e.g. Head office)"), TA("address", "Address")], { itemLabel: "city" }),
  ]},
  { key: "footer", label: "Footer", fields: [
    T("lead", "Lead line"), STR("services", "Service links (text only)"),
    LIST("platform", "Platform links", [T("label", "Label"), T("href", "Link")], { itemLabel: "label" }),
    LIST("social", "Social links", [T("label", "Label"), T("href", "Link")], { itemLabel: "label" }),
    T("copyright", "Copyright line"), T("credit", "Credit line"),
  ]},
];
