// Dữ liệu cấu trúc (schema.org JSON-LD) cho mọi trang của DzamLab.
// Head.tsx gọi buildJsonLd() và in kết quả vào <script type="application/ld+json">.
// Sửa thông tin tác giả ở SITE_AUTHOR bên dưới.
import { GlobalConfiguration } from "../cfg"
import { QuartzPluginData } from "../plugins/vfile"

const SITE_AUTHOR = {
  name: "Dam V. Nguyen",
  alternateName: "anh Dam",
  // Thêm đường dẫn hồ sơ công khai (LinkedIn, ORCID, GitHub...) nếu muốn.
  sameAs: [] as string[],
}

// Trang không phải bài viết: chỉ gắn WebPage/CollectionPage.
const NON_ARTICLE_SLUGS = new Set(["index", "404", "theo-doi-thi-truong/duyet"])

type Json = Record<string, unknown>

function toIso(value: unknown): string | undefined {
  if (!value) return undefined
  const d = value instanceof Date ? value : new Date(String(value))
  return isNaN(d.getTime()) ? undefined : d.toISOString()
}

function titleFor(slug: string, allFiles: QuartzPluginData[]): string | undefined {
  const f = allFiles.find((file) => file.slug === slug)
  const t = f?.frontmatter?.title
  return typeof t === "string" ? t : undefined
}

export function buildJsonLd(
  cfg: GlobalConfiguration,
  fileData: QuartzPluginData,
  allFiles: QuartzPluginData[],
  description: string,
  usesCustomOgImage: boolean,
): Json | undefined {
  if (!cfg.baseUrl || !fileData.slug || fileData.slug === "404") return undefined

  const origin = `https://${cfg.baseUrl}`
  const slug = fileData.slug as string
  const isIndex = slug === "index" || slug.endsWith("/index")
  const isTag = slug === "tags" || slug.startsWith("tags/")
  const cleanSlug = isIndex ? slug.replace(/\/?index$/, "") : slug
  const pageUrl = cleanSlug ? `${origin}/${cleanSlug}${isIndex ? "/" : ""}` : `${origin}/`
  const title = (fileData.frontmatter?.title as string | undefined) ?? cfg.pageTitle
  const lang = cfg.locale ?? "vi-VN"

  const personId = `${origin}/#tac-gia`
  const websiteId = `${origin}/#website`

  const graph: Json[] = [
    {
      "@type": "Person",
      "@id": personId,
      name: SITE_AUTHOR.name,
      alternateName: SITE_AUTHOR.alternateName,
      url: `${origin}/`,
      ...(SITE_AUTHOR.sameAs.length ? { sameAs: SITE_AUTHOR.sameAs } : {}),
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      name: cfg.pageTitle,
      url: `${origin}/`,
      inLanguage: lang,
      publisher: { "@id": personId },
    },
  ]

  // Breadcrumb: Trang chủ › thư mục › ... › trang hiện tại
  const segments = cleanSlug ? cleanSlug.split("/") : []
  if (segments.length > 0) {
    const items: Json[] = [
      { "@type": "ListItem", position: 1, name: "Trang chủ", item: `${origin}/` },
    ]
    segments.forEach((seg, i) => {
      const path = segments.slice(0, i + 1).join("/")
      const isLast = i === segments.length - 1
      const name = isLast
        ? title
        : (titleFor(`${path}/index`, allFiles) ?? (path === "tags" ? "Thẻ" : seg))
      items.push({
        "@type": "ListItem",
        position: i + 2,
        name,
        item: isLast ? pageUrl : `${origin}/${path}/`,
      })
    })
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${pageUrl}#breadcrumb`,
      itemListElement: items,
    })
  }

  const page: Json = {
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: title,
    description,
    inLanguage: lang,
    isPartOf: { "@id": websiteId },
    ...(segments.length > 0 ? { breadcrumb: { "@id": `${pageUrl}#breadcrumb` } } : {}),
  }

  const isAbout = slug === "gioi-thieu" || slug.startsWith("gioi-thieu/")
  if (isIndex || isTag || isAbout || NON_ARTICLE_SLUGS.has(slug)) {
    // Trang giới thiệu (kể cả /gioi-thieu/he-thong/onedrive, /supabase) là AboutPage, không phải bài viết.
    page["@type"] = isAbout ? "AboutPage" : isIndex || isTag ? "CollectionPage" : "WebPage"
    if (isAbout) page["about"] = { "@id": personId }
    if (slug === "index") page["about"] = { "@id": personId }
    graph.push(page)
    return { "@context": "https://schema.org", "@graph": graph }
  }

  // Bài viết
  page["@type"] = "WebPage"
  graph.push(page)

  const fm = (fileData.frontmatter ?? {}) as Record<string, unknown>
  // Chỉ lấy ngày từ frontmatter: ngày của hệ thống file/git khi build trên máy chủ
  // sẽ đổi sau mỗi lần build và làm sai datePublished.
  const modifiedFm =
    toIso(fm["cap-nhat"]) ?? toIso(fm.updated) ?? toIso(fm.modified) ?? toIso(fm.lastmod)
  const datePublished = toIso(fm.date) ?? toIso(fm.published) ?? toIso(fm.created) ?? modifiedFm
  const dateModified =
    modifiedFm && datePublished && modifiedFm < datePublished
      ? datePublished
      : (modifiedFm ?? datePublished)
  const image = usesCustomOgImage
    ? `${origin}/${slug}-og-image.webp`
    : `${origin}/static/og-image.png`
  const isDigest = slug.startsWith("diem-tin/")
  const tags = Array.isArray(fm.tags) ? (fm.tags as string[]) : []

  const article: Json = {
    "@type": isDigest ? "BlogPosting" : "Article",
    "@id": `${pageUrl}#article`,
    mainEntityOfPage: { "@id": `${pageUrl}#webpage` },
    headline: title.length > 110 ? title.slice(0, 109) + "…" : title,
    description,
    image: [image],
    inLanguage: lang,
    author: { "@id": personId },
    publisher: { "@id": personId },
    isPartOf: { "@id": websiteId },
    ...(datePublished ? { datePublished } : {}),
    ...(dateModified ? { dateModified } : {}),
    ...(tags.length ? { keywords: tags.join(", ") } : {}),
  }

  if (isDigest) {
    article["articleSection"] = "Điểm tin"
    article["creativeWorkStatus"] = "Tổng hợp tự động bằng AI"
  }

  // Chương giáo trình: gắn vào khoá học (Course) mà chương thuộc về.
  const courseMatch = slug.match(/^(kien-thuc\/[^/]+\/giao-trinh)\//)
  if (courseMatch) {
    const coursePath = courseMatch[1]
    article["isPartOf"] = [
      { "@id": websiteId },
      {
        "@type": "Course",
        "@id": `${origin}/${coursePath}/#course`,
        name: titleFor(`${coursePath}/index`, allFiles) ?? "Giáo trình",
        url: `${origin}/${coursePath}/`,
        inLanguage: lang,
        provider: { "@id": personId },
      },
    ]
    article["learningResourceType"] = "Chương giáo trình"
  }

  graph.push(article)
  return { "@context": "https://schema.org", "@graph": graph }
}
