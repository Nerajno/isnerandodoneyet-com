<script setup lang="ts">
// PrivacyPage.vue — /privacy (#75)
// Plain-language and exact: every statement here is a fact about how the site works.
// If analytics, cookies or forms are ever added, update this page first.

/** Policy date, not data: change it only when the policy text changes. */
const LAST_UPDATED_ISO = '2026-12-10';
const LAST_UPDATED_LABEL = 'December 10, 2026';

const linkClass =
  'text-accent underline underline-offset-2 decoration-1 hover:decoration-2';
</script>

<template>
  <article class="max-w-prose mx-auto px-6 pt-6 pb-20">
    <h1 class="m-0 font-heading text-4xl md:text-5xl font-bold leading-tight text-strong">Privacy</h1>
    <p class="mt-4 mb-0 text-sm text-soft">
      Last updated <time :datetime="LAST_UPDATED_ISO">{{ LAST_UPDATED_LABEL }}</time>
    </p>

    <section class="mt-12" aria-labelledby="short-heading">
      <h2 id="short-heading" class="m-0 mb-3 font-heading text-2xl font-bold text-strong">The short version</h2>
      <p class="m-0 text-soft leading-relaxed">
        This site has no analytics, no cookies, no tracking, no accounts and no forms.
      </p>
    </section>

    <section class="mt-10" aria-labelledby="device-heading">
      <h2 id="device-heading" class="m-0 mb-3 font-heading text-2xl font-bold text-strong">Stored on your device</h2>
      <p class="m-0 text-soft leading-relaxed">
        One setting, <code class="font-mono text-strong">theme</code> (light or dark), is saved in your browser's
        local storage so the site remembers your choice. It never leaves your browser. Clearing this site's data
        removes it.
      </p>
    </section>

    <section class="mt-10" aria-labelledby="prompt-heading">
      <h2 id="prompt-heading" class="m-0 mb-3 font-heading text-2xl font-bold text-strong">The prompt builder</h2>
      <p class="m-0 text-soft leading-relaxed">
        What you type into the prompt builder stays in your browser. "Copy" only puts the prompt on your clipboard.
        Nothing is sent anywhere.
      </p>
    </section>

    <section class="mt-10" aria-labelledby="hosting-heading">
      <h2 id="hosting-heading" class="m-0 mb-3 font-heading text-2xl font-bold text-strong">Hosting</h2>
      <p class="m-0 text-soft leading-relaxed">
        The site is served by Netlify, which processes standard request data, such as your IP address and browser,
        to deliver pages. See
        <a href="https://www.netlify.com/privacy/" target="_blank" rel="noopener noreferrer" :class="linkClass">Netlify's privacy policy</a>.
      </p>
    </section>

    <section class="mt-10" aria-labelledby="external-heading">
      <h2 id="external-heading" class="m-0 mb-3 font-heading text-2xl font-bold text-strong">External links</h2>
      <p class="m-0 text-soft leading-relaxed">
        Links to talks, articles, projects, GitHub and Bluesky go to other sites, which have their own privacy
        policies.
      </p>
    </section>

    <section class="mt-10" aria-labelledby="changes-heading">
      <h2 id="changes-heading" class="m-0 mb-3 font-heading text-2xl font-bold text-strong">Changes</h2>
      <p class="m-0 text-soft leading-relaxed">
        The date at the top of this page shows when it last changed. If analytics is ever added, this page is
        updated first.
      </p>
    </section>

    <section class="mt-10" aria-labelledby="contact-heading">
      <h2 id="contact-heading" class="m-0 mb-3 font-heading text-2xl font-bold text-strong">Contact</h2>
      <p class="m-0 text-soft leading-relaxed">
        Questions about this page? Open an issue on
        <a
          href="https://github.com/Nerajno/isnerandodoneyet-com/issues"
          target="_blank"
          rel="noopener noreferrer"
          :class="linkClass"
        >the project's GitHub issues</a>.
      </p>
    </section>
  </article>
</template>
