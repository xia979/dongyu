<script setup>
/**
 * 文件职责：通用按钮（映射到原型 .btn 视觉类）。
 * variant：primary(实心) / secondary(默认描边) / danger / warn / text
 */
import { computed } from 'vue'

const props = defineProps({
  variant: { type: String, default: 'secondary' },
  size: { type: String, default: '' },
  block: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  type: { type: String, default: 'button' },
})

const emit = defineEmits(['click'])

const VARIANT_CLS = { primary: 'pri', secondary: '', danger: 'danger', warn: 'warn', text: '' }
const cls = computed(() => [
  'btn',
  VARIANT_CLS[props.variant] ?? '',
  props.size === 'sm' ? 'sm' : '',
  props.block ? 'block' : '',
].filter(Boolean).join(' '))

function onClick(event) {
  if (props.disabled || props.loading) return
  emit('click', event)
}
</script>

<template>
  <button :type="type" class="btn" :class="cls" :disabled="disabled || loading" @click="onClick">
    <slot />
  </button>
</template>
