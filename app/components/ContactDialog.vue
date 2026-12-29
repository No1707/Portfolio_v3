<script setup lang="ts">
import { PhArrowRight, PhX } from "@phosphor-icons/vue";
import { profile } from "#shared/content/site";
import { ui } from "#shared/content/ui";

type Status = "idle" | "sending" | "sent" | "error";

const FIELD =
  "mt-2.5 w-full rounded-xl border border-line bg-surface/40 px-4 text-text transition-colors duration-200 hover:border-line-strong focus:border-accent focus-visible:outline-1 focus-visible:outline-offset-0";

const { t } = useLocale();

const dialog = ref<HTMLDialogElement | null>(null);
const status = ref<Status>("idle");

const unlock = () => (document.documentElement.style.overflow = "");

onMounted(() => {
  dialog.value?.addEventListener("close", unlock);
});

onBeforeUnmount(() => {
  dialog.value?.removeEventListener("close", unlock);
  unlock();
});

const open = () => {
  if (status.value === "sent") status.value = "idle";
  document.documentElement.style.overflow = "hidden";
  dialog.value?.showModal();
};

const close = () => dialog.value?.close();

const onBackdrop = (event: MouseEvent) => {
  if (event.target === event.currentTarget) close();
};

const submit = async (event: Event) => {
  const form = event.target as HTMLFormElement;
  status.value = "sending";
  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    if (!response.ok) throw new Error(String(response.status));
    form.reset();
    status.value = "sent";
  } catch {
    status.value = "error";
  }
};
</script>

<template>
  <button
    type="button"
    aria-haspopup="dialog"
    class="group inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-accent px-6 text-sm font-medium text-accent-contrast transition-colors duration-200 hover:bg-accent-hover"
    @click="open"
  >
    {{ t(ui.contact.cta) }}
    <PhArrowRight
      :size="16"
      weight="bold"
      aria-hidden="true"
      class="transition-transform duration-200 group-hover:translate-x-0.5"
    />
  </button>

  <dialog
    ref="dialog"
    aria-labelledby="contact-form-title"
    class="m-auto w-[min(34rem,calc(100%-2.5rem))] rounded-2xl border border-line bg-bg p-0 text-text shadow-2xl transition duration-200 backdrop:bg-bg/70 backdrop:backdrop-blur-sm starting:translate-y-3 starting:opacity-0"
    @click="onBackdrop"
  >
    <div class="p-6 sm:p-8">
      <div class="flex items-center justify-between gap-6">
        <h3 id="contact-form-title" class="text-h3 font-medium">{{ t(ui.contact.cta) }}</h3>
        <button
          type="button"
          :aria-label="t(ui.form.close)"
          class="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-line text-muted transition-colors duration-200 hover:border-line-strong hover:text-text"
          @click="close"
        >
          <PhX :size="16" weight="bold" aria-hidden="true" />
        </button>
      </div>

      <p
        v-if="status === 'sent'"
        role="status"
        class="mt-8 rounded-xl border border-accent/40 bg-accent/10 p-4 text-sm"
      >
        {{ t(ui.form.sent) }}
      </p>

      <form v-else class="mt-8 space-y-5" @submit.prevent="submit">
        <div class="grid gap-5 sm:grid-cols-2">
          <label class="block">
            <span class="label text-faint">{{ t(ui.form.name) }}</span>
            <input name="name" required :maxlength="100" autocomplete="name" :class="`h-12 ${FIELD}`" >
          </label>
          <label class="block">
            <span class="label text-faint">{{ t(ui.form.email) }}</span>
            <input
              name="email"
              type="email"
              required
              :maxlength="200"
              autocomplete="email"
              :class="`h-12 ${FIELD}`"
            >
          </label>
        </div>

        <label class="block">
          <span class="label text-faint">{{ t(ui.form.message) }}</span>
          <textarea
            name="message"
            required
            :minlength="10"
            :maxlength="5000"
            :rows="5"
            :class="`block resize-y py-3 ${FIELD}`"
          />
        </label>

        <div aria-hidden="true" class="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Company
            <input name="company" :tabindex="-1" autocomplete="off" >
          </label>
        </div>

        <p v-if="status === 'error'" role="alert" class="text-sm text-muted">
          {{ t(ui.form.error) }}
          <a :href="`mailto:${profile.email}`" class="text-accent underline underline-offset-4">
            {{ profile.email }}
          </a>
          .
        </p>

        <button
          type="submit"
          :disabled="status === 'sending'"
          class="inline-flex h-12 cursor-pointer items-center rounded-full bg-accent px-6 text-sm font-medium text-accent-contrast transition-colors duration-200 hover:bg-accent-hover disabled:cursor-wait disabled:opacity-70"
        >
          {{ t(status === "sending" ? ui.form.sending : ui.form.send) }}
        </button>
      </form>
    </div>
  </dialog>
</template>
