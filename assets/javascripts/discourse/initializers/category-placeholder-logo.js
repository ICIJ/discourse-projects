import { withPluginApi } from "discourse/lib/plugin-api";
import categoryPlaceholderLogo from "../helpers/category-logo-placeholder";

/**
 * The role of this initializer is to provide a placeholder logo for categories
 * that do not have an uploaded logo.
 */
function initialize(api) {
  const siteSettings = api.container.lookup("service:site-settings");

  api.addModelAccessor("category", "uploaded_logo", {
    get() {
      return this._rawUploadedLogo ?? this.uploaded_logo_placeholder;
    },
    set(value) {
      this._rawUploadedLogo = value;
    },
  });

  api.addModelGetter("category", "uploaded_logo_placeholder", function () {
    if (!this.showLogoPlaceholder) {
      return null;
    }
    const svg = categoryPlaceholderLogo(this.name, this.color, this.text_color);
    const header = "data:image/svg+xml;charset=utf-8";
    const payload = encodeURIComponent(svg);
    const url = `${header},${payload}`;
    return { url, height: 60, width: 60 };
  });

  api.addModelGetter("category", "showLogoPlaceholder", function () {
    return siteSettings.projects_show_logo_placeholder && this.is_project;
  });
}

export default {
  name: "category-placeholder-logo",
  initialize() {
    withPluginApi(initialize);
  },
};
