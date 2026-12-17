import Component from "@glimmer/component";
import { service } from "@ember/service";
import { modifier } from "ember-modifier";

// Core's CategoriesTopicList hardcodes the "More" link to the global /latest
// and offers no hook around it. This outlet is the only one rendered inside
// that component, so we reach the sibling link from here and scope it to the
// category, keeping core's filter (latest or top) and query string.
const rewriteMoreLink = modifier((element, [categoryUrl]) => {
  const topicList = element.closest(".table-heading").parentElement;
  const moreLink = topicList.querySelector(".more-topics a");

  if (!moreLink) {
    return;
  }

  const originalHref = moreLink.getAttribute("href");
  const { pathname, search } = new URL(moreLink.href);
  const filter = pathname.split("/").pop();
  moreLink.setAttribute("href", `${categoryUrl}/l/${filter}${search}`);

  // Ember reuses the topic list DOM across transitions, so core's link must
  // come back once we leave the category.
  return () => moreLink.setAttribute("href", originalHref);
});

export default class ProjectLatestMoreLinkConnector extends Component {
  @service router;
  @service siteSettings;

  get parentCategory() {
    const isSubcategoriesPage =
      this.router.currentRouteName === "discovery.subcategories";

    if (!isSubcategoriesPage) {
      return null;
    }

    return this.router.currentRoute.attributes?.parentCategory;
  }

  get shouldRender() {
    const isEnabled = this.siteSettings.projects_limit_latest_to_category;
    return isEnabled && !!this.parentCategory;
  }

  <template>
    {{#if this.shouldRender}}
      <span hidden {{rewriteMoreLink this.parentCategory.url}}></span>
    {{/if}}
  </template>
}
