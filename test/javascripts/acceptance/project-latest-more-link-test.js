import { visit } from "@ember/test-helpers";
import { test } from "qunit";
import { cloneJSON } from "discourse/lib/object";
import discoveryFixtures from "discourse/tests/fixtures/discovery-fixtures";
import { acceptance } from "discourse/tests/helpers/qunit-helpers";

const fixture = discoveryFixtures["/categories.json"];
const categories = fixture.category_list.categories.map((cat) => {
  return { ...cat, is_project: ["blog", "faq"].includes(cat.slug) };
});

acceptance("Project latest More link", function (needs) {
  needs.site(cloneJSON({ categories }));
  needs.settings({
    projects_enabled: true,
    projects_limit_latest_to_category: true,
    desktop_category_page_style: "categories_and_latest_topics",
  });

  test("points the More link to the project's latest topics", async function (assert) {
    await visit("/c/blog/13/subcategories");

    assert.dom(".more-topics a").hasAttribute("href", "/c/blog/13/l/latest");
  });

  test("keeps the global More link outside a project", async function (assert) {
    await visit("/categories");

    assert.dom(".more-topics a").hasAttribute("href", "/latest");
  });

  test("restores the global More link when leaving a project", async function (assert) {
    await visit("/c/blog/13/subcategories");
    await visit("/categories");

    assert.dom(".more-topics a").hasAttribute("href", "/latest");
  });

  test("follows the project when moving to another one", async function (assert) {
    await visit("/c/blog/13/subcategories");
    await visit("/c/faq/4/subcategories");

    assert.dom(".more-topics a").hasAttribute("href", "/c/faq/4/l/latest");
  });
});

acceptance(
  "Project latest More link sorted by creation date",
  function (needs) {
    needs.site(cloneJSON({ categories }));
    needs.settings({
      projects_enabled: true,
      projects_limit_latest_to_category: true,
      desktop_category_page_style: "categories_and_latest_topics_created_date",
    });

    test("keeps the creation date order", async function (assert) {
      await visit("/c/blog/13/subcategories");

      assert
        .dom(".more-topics a")
        .hasAttribute("href", "/c/blog/13/l/latest?order=created");
    });
  }
);
