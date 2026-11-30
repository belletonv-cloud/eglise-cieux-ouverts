<template>
  <section
    class="block-text-img block-textimage" :data-block-id="blockId"
    :style="{ background: backgroundColor, color: textColor }"
    :class="[visibilityClasses, { 'reverse': reverse }, `style-${visualStyle || 'default'}`]"
  >
    <div class="ti-inner">
      <div class="ti-text">
        <h2 class="ti-title" data-field-key="title" :style="{ color: textColor, ...fieldFontStyle(fieldFonts, 'title', fieldFontSizes) }">{{ title }}</h2>
        <p v-if="subtitle" class="ti-subtitle" data-field-key="subtitle" :style="fieldFontStyle(fieldFonts, 'subtitle', fieldFontSizes)">{{ subtitle }}</p>
        <div class="ti-body" data-field-key="body" :style="fieldFontStyle(fieldFonts, 'body', fieldFontSizes)" v-html="sanitizedBody"></div>
        <div v-if="ctaText || buttons.length" class="ti-buttons">
          <a v-if="ctaText" :href="ctaLink" class="ti-cta" data-field-key="ctaText" :style="fieldFontStyle(fieldFonts, 'ctaText', fieldFontSizes)">{{ ctaText }}</a>
          <template v-for="(btn, i) in buttons" :key="i">
            <a v-if="btn.text" :href="btn.link" class="ti-cta ti-cta-extra">{{ btn.text }}</a>
          </template>
        </div>
      </div>
      <div class="ti-image">
        <div v-if="visualStyle === 'messagesLaptop'" class="ti-laptop-shell">
          <div class="ti-laptop-screen-frame">
            <div class="ti-laptop-content">
              <img v-if="image" :src="image" :alt="title" class="ti-img" data-field-key="image" loading="lazy" />
              <div v-else-if="!imagePromoted" class="ti-img-placeholder">🖼️</div>
            </div>
          </div>
          <div class="ti-laptop-base"></div>
        </div>
        <img v-else-if="image" :src="image" :alt="title" class="ti-img" data-field-key="image" loading="lazy" />
        <div v-else-if="!imagePromoted" class="ti-img-placeholder">🖼️</div>
        <div v-if="images.length" class="ti-gallery-extra">
          <img
            v-for="(src, i) in images"
            :key="i"
            :src="src"
            :alt="`${title} — image ${i + 2}`"
            class="ti-gallery-thumb"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { sanitizeHtml } from '~/utils/sanitize.js'
import { fieldFontStyle } from '~/utils/fonts.js'
const props = defineProps({
  blockId: { type: String, default: '' },
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  body: { type: String, default: '' },
  image: { type: String, default: '' },
  images: { type: Array, default: () => [] },
  reverse: { type: Boolean, default: false },
  visualStyle: { type: String, default: 'default' },
  ctaText: { type: String, default: '' },
  ctaLink: { type: String, default: '' },
  buttons: { type: Array, default: () => [] },
  backgroundColor: { type: String, default: '#ffffff' },
  textColor: { type: String, default: '#1a1a2e' },
  animation: { type: String, default: 'slideLeft' },
  visibility: { type: Object, default: () => ({}) },
  isTriggered: { type: Boolean, default: false },
  previewDevice: { type: String, default: 'desktop' },
  fieldFonts: { type: Object, default: () => ({}) },
  fieldFontSizes: { type: Object, default: () => ({}) },
  promotedFields: { type: Array, default: () => [] },
})
// Un champ promu ("Rendre déplaçable") vide sa valeur fixe pour exister
// ailleurs en élément libre — sans ce garde-fou, le placeholder "image
// manquante" resterait affiché à son ancien emplacement alors que l'image
// existe toujours (juste déplacée), donnant l'impression d'un bug visuel.
const imagePromoted = computed(() => props.promotedFields.includes('image'))
const visibilityClasses = computed(() => ({
  'hide-mobile': props.visibility.mobile === false,
  'hide-tablet': props.visibility.tablet === false,
  'hide-desktop': props.visibility.desktop === false,
}))
const sanitizedBody = computed(() => props.body ? sanitizeHtml(props.body) : '')
</script>

<style scoped>
.block-textimage { container-type: inline-size; padding: 80px 24px; }
.ti-inner {
  max-width: 1100px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 60px;
  align-items: center;
}
.reverse .ti-inner { direction: rtl; }
.reverse .ti-inner > * { direction: ltr; }
.ti-title {
  font-family: Georgia, serif;
  font-size: clamp(1.6em, 4vw, 2.4em);
  font-weight: 700;
  margin-bottom: 20px;
  line-height: 1.25;
}
.ti-subtitle {
  margin: -4px 0 22px;
  font-size: 1.4em;
  font-weight: 700;
  opacity: 0.85;
}
.ti-body { font-size: 1.05em; line-height: 1.75; opacity: 0.9; margin-bottom: 28px; }
.ti-buttons { display: flex; flex-wrap: wrap; gap: 12px; }
.ti-cta {
  display: inline-block;
  padding: 12px 28px;
  border-radius: 50px;
  background: #064886;
  color: white;
  font-weight: 600;
  text-decoration: none;
  transition: transform 0.2s, box-shadow 0.2s;
}
.ti-cta:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0,0,0,0.15); }
.ti-cta-extra {
  background: transparent;
  color: inherit;
  border: 2px solid currentColor;
}
.ti-img { width: 100%; height: auto; aspect-ratio: auto 4 / 3; /* place réservée avant le chargement : la page ne saute plus */ border-radius: 16px; box-shadow: 0 8px 40px rgba(0,0,0,0.15); }
.ti-img-placeholder { width: 100%; aspect-ratio: 4/3; border-radius: 16px; background: rgba(0,0,0,0.05); display: flex; align-items: center; justify-content: center; font-size: 3em; }
.ti-gallery-extra {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(72px, 1fr));
  gap: 8px;
  margin-top: 12px;
}
.ti-gallery-thumb {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.12);
}

.style-messagesSeamless {
  padding: 30px 24px;
  background: white !important;
}

.style-messagesSeamless .ti-inner {
  max-width: 1120px;
  gap: 40px;
}

.style-messagesSeamless .ti-title {
  font-family: var(--font-heading);
  font-size: 48px;
  font-style: italic;
  margin-bottom: 10px;
}

.style-messagesSeamless .ti-body {
  font-size: 18px;
  line-height: 1.8;
  opacity: 0.85;
}

.style-messagesSeamless .ti-subtitle {
  font-family: Helvetica, Arial, sans-serif;
  font-size: 24px;
  margin-bottom: 30px;
}

.style-messagesSeamless .ti-body :deep(ul) {
  margin: 16px 0;
  padding-left: 24px;
}

.style-messagesSeamless .ti-body :deep(li) {
  margin: 10px 0;
}

.style-messagesSeamless .ti-img {
  border-radius: 0;
  box-shadow: none;
}

.style-messagesSeamless .ti-cta {
  padding: 16px 32px;
  font-size: 18px;
  border-radius: 30px;
}

@container (max-width: 768px) {
  .ti-inner { grid-template-columns: 1fr; gap: 32px; }
  .reverse .ti-inner { direction: ltr; }
  .style-messagesSeamless .ti-title { font-size: 36px; }
  .style-messagesSeamless .ti-subtitle { font-size: 20px; }
}

.style-messagesLaptop .ti-laptop-shell {
  position: relative;
  width: 100%;
  max-width: 800px;
  perspective: 1200px;
}

.style-messagesLaptop .ti-laptop-screen-frame {
  background-color: #ffffff;
  background-image: radial-gradient(circle at 94.35% 89.61%, #054886 0%, 20%, rgba(5, 72, 134, 0) 40%), radial-gradient(circle at 9.07% 95.57%, rgba(238, 108, 113, 0.99) 0%, 25%, rgba(238, 108, 113, 0) 50%), radial-gradient(circle at 4.04% 13.51%, #054886 0%, 42%, rgba(5, 72, 134, 0) 70%), radial-gradient(circle at 93.32% 10.65%, #EF4B54 0%, 42%, rgba(239, 75, 84, 0) 70%), radial-gradient(circle at 48.90% 49.52%, #FFFFFF 0%, 100%, rgba(255, 255, 255, 0) 100%);
  border: 1px solid rgba(199, 199, 199, 1);
  border-radius: 12px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.6);
  padding: 2.5%;
  position: relative;
  z-index: 2;
}

.style-messagesLaptop .ti-laptop-content {
  background: white;
  border-radius: 4px;
  overflow: hidden;
  box-shadow: inset 0 0 2px rgba(0, 0, 0, 0.1);
}

.style-messagesLaptop .ti-laptop-content .ti-img,
.style-messagesLaptop .ti-laptop-content .ti-img-placeholder {
  border-radius: 0;
  box-shadow: none;
}

.style-messagesLaptop .ti-laptop-base {
  position: relative;
  width: 114%;
  left: -7%;
  height: 16px;
  background: linear-gradient(to bottom, #e2e2e2 0%, #a8a8a8 100%);
  border-radius: 0 0 16px 16px;
  box-shadow: inset 0 1px 2px rgba(255,255,255,0.8), 0 10px 20px rgba(0,0,0,0.25);
  z-index: 1;
  margin-top: -2px;
}

.style-messagesLaptop .ti-laptop-base::before {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 14%;
  height: 4px;
  background: #999;
  border-radius: 0 0 4px 4px;
}

.style-messagesLaptop .ti-cta {
  padding: 16px 32px;
  font-size: 18px;
  border-radius: 30px;
}

@container (max-width: 768px) {
  .style-messagesLaptop .ti-inner { padding: 28px 16px; border-radius: 18px; }
  .style-messagesLaptop .ti-title { font-size: 36px; }
  .style-messagesLaptop .ti-subtitle { font-size: 20px; }
}

@container (max-width: 600px) {
  .block-textimage { padding: 50px 20px; }
}
</style>
