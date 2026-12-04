export default {
  layout: "article.njk",
  ogType: "article",
  permalink: (data) => (data.draft ? false : `/news/${data.page.fileSlug}/`),
};
