export default {
  layout: "page.njk",
  eleventyExcludeFromCollections: true,
  permalink: (data) => `/${data.page.fileSlug}/`,
};
