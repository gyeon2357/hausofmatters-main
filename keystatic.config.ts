import { config, fields, collection } from "@keystatic/core";

// Default slugify (@sindresorhus/slugify) transliterates Latin accents but
// drops Hangul entirely, so a pure-Korean title would generate an empty
// filename. Keep any letter/number (any script) and hyphenate the rest.
function koreanSafeSlug(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

// Collection list views sort by slug as a plain string, so "hom-10" sorts
// before "hom-2". Extract the trailing number and zero-pad it so the same
// string sort lands in numeric order, while keeping each prefix grouped.
function numericSlugSort(slug: string) {
  const m = slug.match(/^(.*?)(\d+)$/);
  if (!m) return slug;
  const [, prefix, num] = m;
  return `${prefix}${num.padStart(6, "0")}`;
}

const storage =
  process.env.NODE_ENV === "production"
    ? ({ kind: "github", repo: "gyeon2357/hausofmatters-main" } as const)
    : ({ kind: "local" } as const);

export default config({
  storage,

  collections: {
    // ── Magazine ──────────────────────────
    magazine: collection({
      label: "Magazine",
      path: "src/data/magazine/*",
      format: { data: "yaml" },
      slugField: "pageName",
      parseSlugForSort: numericSlugSort,
      schema: {
        pageName: fields.slug({
          name: {
            label: "표시용 이름 (선택, 비워둬도 됨)",
            description: "예: HOM Vol.35 — 안 쓰면 바로 아래 Page Name만 입력해도 됩니다",
            validation: { isRequired: false },
          },
          slug: {
            label: "Page Name (Filename)",
            description: "ex) hom-35 또는 w-hom-12",
            generate: koreanSafeSlug,
          },
        }),
        category: fields.select({
          label: "종류",
          options: [
            { label: "HOM (한국힙합)", value: "hom" },
            { label: "w/HOM (해외힙합)", value: "w-hom" },
            { label: "Special", value: "special" },
          ],
          defaultValue: "hom",
        }),
        date: fields.date({ label: "발행일" }),
        pdfPath: fields.text({
          label: "PDF 경로",
          description: "로컬: /pdf/hom-35.pdf  /  외부 URL: https://...",
        }),
        image: fields.object(
          {
            src: fields.image({
              label: "이미지 업로드",
              directory: "public/images/magazine/thumb",
              publicPath: "/images/magazine/thumb/",
            }),
            alt: fields.text({ label: "대체 텍스트 (선택)" }),
          },
          { label: "커버 이미지" }
        ),
        toc: fields.text({
          label: "목차",
          multiline: true,
          description: "줄바꿈 그대로 표시됩니다. 붙여넣기 바로 사용 가능",
        }),
      },
    }),

    // ── Album ─────────────────────────────
    album: collection({
      label: "Album",
      path: "src/data/albums/*",
      format: { contentField: "body" },
      slugField: "name",
      schema: {
        name: fields.slug({
          name: { label: "앨범명" },
          slug: {
            label: "Page Name (Filename)",
            description: "영문 소문자, 하이픈. ex) black-dot (앨범명 입력 시 자동 생성, 중복되면 직접 수정)",
            generate: koreanSafeSlug,
          },
        }),
        artist: fields.text({
          label: "아티스트",
          description: "artists 폴더 파일이 있으면 파일명(ID)을, 없으면 이름 직접 입력",
        }),
        release: fields.date({ label: "발매일 ✱" }),
        category: fields.select({
          label: "카테고리",
          options: [
            { label: "HOM (한국힙합)", value: "hom" },
            { label: "w/HOM (해외힙합)", value: "w-hom" },
          ],
          defaultValue: "hom",
        }),
        magazine: fields.text({
          label: "매거진 연결",
          description: "ex) hom-35 또는 w-hom-12",
        }),
        relatedAlbums: fields.array(
          fields.text({ label: "앨범 ID" }),
          {
            label: "관련 앨범 (선택)",
            description: "앨범 파일명(ID) 입력. ex) black, 6seoul",
            itemLabel: props => props.value,
          }
        ),
        editor: fields.text({ label: "에디터" }),
        recommended: fields.checkbox({ label: "Pick (추천)" }),
        image: fields.object(
          {
            src: fields.image({
              label: "이미지 업로드",
              directory: "public/images/albums",
              publicPath: "/images/albums/",
            }),
            alt: fields.text({ label: "대체 텍스트 (선택)" }),
          },
          { label: "커버 이미지" }
        ),
        tracks: fields.text({
          label: "트랙리스트 ✱",
          multiline: true,
          description: "한 줄에 트랙 하나씩 입력. 자동으로 번호 리스트로 표시됩니다.",
        }),
        body: fields.markdoc({
          label: "본문 (리뷰)",
          image: {
            directory: "public/images/albums",
            publicPath: "/images/albums/",
          },
        }),
      },
    }),

    // ── Interview ─────────────────────────
    interview: collection({
      label: "Interview",
      path: "src/data/interview/*",
      format: { contentField: "body" },
      slugField: "artist",
      schema: {
        artist: fields.slug({
          name: {
            label: "아티스트명",
            description: "페이지에 표시되는 이름. ex) DJ POOL (띄어쓰기 가능)",
          },
          slug: {
            label: "Page Name (Filename)",
            description: "URL 슬러그. ex) dj-pool (아티스트명과 별개, 자동 생성되며 직접 수정 가능)",
            generate: koreanSafeSlug,
          },
        }),
        date: fields.date({ label: "발행일" }),
        published: fields.checkbox({ label: "공개 여부", defaultValue: true }),
        coverImage: fields.object(
          {
            src: fields.image({
              label: "이미지 업로드",
              directory: "public/images/interview",
              publicPath: "/images/interview/",
            }),
            alt: fields.text({ label: "대체 텍스트 (선택)" }),
          },
          { label: "커버 이미지" }
        ),
        body: fields.markdoc({
          label: "본문 (Q&A)",
          description: "**볼드 단락** = 질문  /  일반 단락 = 답변",
          image: {
            directory: "public/images/interview",
            publicPath: "/images/interview/",
          },
        }),
      },
    }),

    // ── Feature ───────────────────────────
    feature: collection({
      label: "Feature",
      path: "src/data/feature/*",
      format: { contentField: "body" },
      slugField: "title",
      schema: {
        title: fields.slug({
          name: {
            label: "표시용 제목 (선택, 비워둬도 됨)",
            description: "안 쓰면 바로 아래 Page Name만 입력해도 됩니다",
            validation: { isRequired: false },
          },
          slug: {
            label: "Page Name (Filename)",
            description: "영문 소문자, 하이픈. 파일명이 페이지 제목이 됩니다. ex) black-dot-review",
            generate: koreanSafeSlug,
          },
        }),
        artist: fields.text({ label: "아티스트 (선택)" }),
        date: fields.date({ label: "날짜" }),
        category: fields.text({
          label: "카테고리",
          description: "ex) 공연후기, 앨범리뷰, 칼럼",
        }),
        tags: fields.array(
          fields.text({ label: "태그" }),
          {
            label: "태그",
            description: "ex) culture, movie, lifestyle — 목록/상세 페이지에 작은 태그로 표시됩니다",
            itemLabel: props => props.value,
          }
        ),
        coverImage: fields.object(
          {
            src: fields.image({
              label: "이미지 업로드",
              directory: "public/images/feature",
              publicPath: "/images/feature/",
            }),
            alt: fields.text({ label: "대체 텍스트 (선택)" }),
          },
          { label: "커버 이미지" }
        ),
        link: fields.text({
          label: "연결 링크 (선택)",
          description: "앨범 ID (ex. 6seoul) 또는 매거진 ID (ex. hom-35) → 버튼 자동 생성",
        }),
        published: fields.checkbox({ label: "공개 여부", defaultValue: true }),
        body: fields.markdoc({
          label: "본문",
          image: {
            directory: "public/images/feature",
            publicPath: "/images/feature/",
          },
        }),
      },
    }),
  },
});
