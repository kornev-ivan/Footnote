import assert from "node:assert/strict"
import { test } from "node:test"
import {
  findNightIllustration,
  indexNightIllustrations,
  relativeIllustrationSrc,
  resolveIllustrationPath,
} from "./illustrations"

test("matches Cyrillic suffixes and uppercase PNG extensions in the same folder", () => {
  const night = "Медиа/Ил.1(н).PNG"
  const index = indexNightIllustrations(["Другие/Ил.1(н).PNG", night])
  assert.equal(findNightIllustration("Медиа/Ил.1(д).png", index), night)
})

test("allows a unique fallback but does not choose an ambiguous image", () => {
  const night = "a/img(н).png"
  assert.equal(findNightIllustration("b/img(д).png", indexNightIllustrations([night])), night)
  assert.equal(
    findNightIllustration("b/img(д).png", indexNightIllustrations([night, "c/img(н).png"])),
    undefined,
  )
  assert.equal(findNightIllustration("b/img.png", indexNightIllustrations([night])), undefined)
})

test("handles malformed URI escapes without breaking the build", () => {
  assert.equal(resolveIllustrationPath("notes/page", "./%broken.png"), undefined)
  assert.equal(resolveIllustrationPath("notes/page", "../media/a.png"), "media/a.png")
})

test("night image URL remains relative on a site hosted under a subpath", () => {
  assert.equal(relativeIllustrationSrc("notes/page", "media/a.png"), "../media/a.png")
  assert.equal(relativeIllustrationSrc("index", "media/a.png"), "media/a.png")
})
